<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import { P, alpha } from '../lib/palette';
  import { setupCanvas, pointerPos, registerDemo, reduceMotion } from '../lib/canvas';
  import Chips from '../lib/Chips.svelte';
  import Icon from '../lib/Icon.svelte';

  type Mode = 'vlm' | 'vljepa';
  interface FrameDef {
    id: number;
    event: 0 | 1 | 2;
    caption: string;
    shift: number;
    embedY: number; // posición simbólica en la trayectoria continua
  }

  const FRAMES: FrameDef[] = [
    { id: 1, event: 0, caption: 'Toma una taza', shift: 0.92, embedY: 0.20 },
    { id: 2, event: 0, caption: 'Toma una taza', shift: 0.14, embedY: 0.24 },
    { id: 3, event: 0, caption: 'Toma una taza', shift: 0.18, embedY: 0.27 },
    { id: 4, event: 1, caption: 'Sirve café', shift: 0.86, embedY: 0.56 },
    { id: 5, event: 1, caption: 'Sirve café', shift: 0.16, embedY: 0.60 },
    { id: 6, event: 2, caption: 'Camina hacia la mesa', shift: 0.89, embedY: 0.86 },
    { id: 7, event: 2, caption: 'Camina hacia la mesa', shift: 0.15, embedY: 0.89 },
    { id: 8, event: 2, caption: 'Camina hacia la mesa', shift: 0.12, embedY: 0.91 },
  ];

  const W = 580, H = 296;
  const FW = 64, FH = 54, GAP = 8, PAD_X = 6, TOP_Y = 24;

  let mode = $state<Mode>('vljepa');
  let threshold = $state(0.45);
  let curFrame = $state(reduceMotion ? 7 : 5);
  let playing = $state(!reduceMotion);
  let cvFocused = $state(false);
  let fig: HTMLElement, cv: HTMLCanvasElement;
  let draw = () => {};

  const decodedSet = $derived.by(() => {
    const s = new Set<number>();
    FRAMES.forEach((f, i) => {
      if (mode === 'vlm' || f.shift >= threshold) s.add(i);
    });
    return s;
  });

  const decodeCount = $derived(decodedSet.size);

  const ratioLabel = $derived.by(() => {
    if (mode === 'vlm') return '1,0× (decodifica todos los fotogramas)';
    if (decodeCount === 0) return '0 decodificaciones (umbral demasiado alto)';
    const r = FRAMES.length / decodeCount;
    return `${r.toFixed(1).replace('.', ',')}× menos llamadas al decodificador`;
  });

  const emittedCaptions = $derived.by(() => {
    const out: { frame: number; text: string }[] = [];
    FRAMES.forEach((f, i) => {
      if (decodedSet.has(i)) out.push({ frame: f.id, text: f.caption });
    });
    return out;
  });

  const activeCaption = $derived.by(() => {
    for (let i = curFrame; i >= 0; i--) {
      if (decodedSet.has(i)) return { text: FRAMES[i].caption, fromFrame: FRAMES[i].id, triggeredHere: i === curFrame };
    }
    return { text: '(ninguna descripción emitida aún)', fromFrame: 0, triggeredHere: false };
  });

  function selectFrame(idx: number) {
    curFrame = Math.max(0, Math.min(FRAMES.length - 1, idx));
    draw();
  }

  function reset() {
    curFrame = 0;
    playing = !reduceMotion;
    draw();
  }

  function onCanvasKey(e: KeyboardEvent) {
    if (e.key === 'ArrowRight') { e.preventDefault(); playing = false; selectFrame(curFrame + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); playing = false; selectFrame(curFrame - 1); }
    else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); playing = !playing; }
  }

  $effect(() => {
    mode;
    threshold;
    curFrame;
    untrack(() => draw());
  });

  onMount(() => {
    const ctx = setupCanvas(cv, W, H);

    /** Ilustración vectorial compacta de cada uno de los 8 fotogramas del flujo continuo. */
    function drawMiniScene(idx: number, x: number, y: number, w: number, h: number) {
      ctx.save();
      ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
      ctx.fillStyle = P.surface; ctx.fillRect(x, y, w, h);

      const f = FRAMES[idx];
      if (f.event === 0) {
        // Evento 1: Toma una taza (frames 0, 1, 2)
        const lift = idx === 2 ? 7 : idx === 1 ? 2 : 0;
        const reach = idx === 0 ? 10 : 24;
        ctx.fillStyle = alpha(P.line, 0.7); ctx.fillRect(x, y + h - 13, w, 13);
        // Taza
        const mx = x + 36, my = y + h - 27 - lift;
        ctx.fillStyle = P.ctx; ctx.fillRect(mx, my, 13, 14);
        ctx.strokeStyle = P.ctx; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(mx + 13, my + 7, 4, -1.3, 1.3); ctx.stroke();
        // Mano acercándose
        ctx.strokeStyle = P.ink; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(x + 4, y + 24 - lift * 0.6); ctx.lineTo(x + reach, y + h - 20 - lift); ctx.stroke();
        ctx.fillStyle = P.ink; ctx.beginPath(); ctx.arc(x + reach + 3, y + h - 20 - lift, 3.5, 0, Math.PI * 2); ctx.fill();
      } else if (f.event === 1) {
        // Evento 2: Sirve café (frames 3, 4)
        const fillH = idx === 3 ? 6 : 11;
        ctx.fillStyle = alpha(P.line, 0.7); ctx.fillRect(x, y + h - 13, w, 13);
        // Taza
        ctx.fillStyle = P.ctx; ctx.fillRect(x + 18, y + h - 27, 15, 14);
        ctx.fillStyle = P.trunk; ctx.fillRect(x + 20, y + h - 14 - fillH, 11, fillH);
        // Jarra inclinada vertiendo
        ctx.save();
        ctx.translate(x + 45, y + 17);
        ctx.rotate(-0.55);
        ctx.fillStyle = P.tgt; ctx.fillRect(-7, -6, 14, 15);
        ctx.restore();
        // Chorro de café
        ctx.strokeStyle = P.trunk; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x + 36, y + 19); ctx.quadraticCurveTo(x + 28, y + 23, x + 26, y + h - 25); ctx.stroke();
      } else {
        // Evento 3: Camina hacia la mesa (frames 5, 6, 7)
        const stepPos = idx - 5;
        const px = x + 13 + stepPos * 11;
        ctx.strokeStyle = P.line; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(x, y + h - 8); ctx.lineTo(x + w, y + h - 8); ctx.stroke();
        // Mesa a la derecha
        ctx.fillStyle = P.trunk;
        ctx.fillRect(x + w - 18, y + h - 22, 16, 3);
        ctx.fillRect(x + w - 15, y + h - 19, 2.5, 11);
        ctx.fillRect(x + w - 6, y + h - 19, 2.5, 11);
        // Figura caminando con taza
        ctx.fillStyle = P.ink;
        ctx.beginPath(); ctx.arc(px, y + 16, 4, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = P.ink; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px, y + 20); ctx.lineTo(px, y + 34);
        ctx.moveTo(px, y + 34); ctx.lineTo(px - 5, y + 45);
        ctx.moveTo(px, y + 34); ctx.lineTo(px + 5, y + 45);
        ctx.moveTo(px, y + 24); ctx.lineTo(px + 9, y + 27);
        ctx.stroke();
        ctx.fillStyle = P.ctx; ctx.fillRect(px + 8, y + 23, 6, 7);
      }
      ctx.restore();
    }

    draw = () => {
      ctx.fillStyle = P.bg; ctx.fillRect(0, 0, W, H);

      // 1. Tira de 8 fotogramas + insignias de decodificación
      for (let i = 0; i < FRAMES.length; i++) {
        const fx = PAD_X + i * (FW + GAP);
        const isCurrent = i === curFrame;
        const isFuture = i > curFrame;
        const fired = decodedSet.has(i);

        ctx.save();
        if (isFuture) ctx.globalAlpha = 0.55;
        drawMiniScene(i, fx, TOP_Y, FW, FH);

        // Borde del fotograma
        ctx.strokeStyle = isCurrent ? P.ctx : P.line;
        ctx.lineWidth = isCurrent ? 2.5 : 1;
        ctx.strokeRect(fx + 0.5, TOP_Y + 0.5, FW - 1, FH - 1);

        // Etiqueta de tiempo t1..t8
        ctx.fillStyle = isCurrent ? P.ctx : P.muted;
        ctx.font = (isCurrent ? '700 ' : '500 ') + '11px ' + P.mono;
        ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
        ctx.fillText('t' + FRAMES[i].id, fx + FW / 2, TOP_Y - 7);

        // Insignia debajo del fotograma
        const badgeY = TOP_Y + FH + 6;
        if (fired) {
          const col = mode === 'vlm' && FRAMES[i].shift < 0.4 ? P.bad : P.pred;
          ctx.fillStyle = alpha(col, 0.16);
          ctx.fillRect(fx + 6, badgeY, FW - 12, 16);
          ctx.strokeStyle = col; ctx.lineWidth = 1.2;
          ctx.strokeRect(fx + 6, badgeY, FW - 12, 16);
          ctx.fillStyle = col; ctx.font = '700 9.5px ' + P.mono; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('DEC', fx + FW / 2, badgeY + 8.5);
        } else {
          ctx.fillStyle = P.muted; ctx.font = '500 9.5px ' + P.mono; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('omite', fx + FW / 2, badgeY + 8.5);
        }
        ctx.restore();
      }

      // 2. Gráfico de cambio semántico Δs y trayectoria latente continua
      const chartTop = 114, chartH = 88, chartBot = chartTop + chartH;
      ctx.fillStyle = P.surface; ctx.fillRect(PAD_X, chartTop, W - PAD_X * 2, chartH);
      ctx.strokeStyle = P.line; ctx.lineWidth = 1;
      ctx.strokeRect(PAD_X + 0.5, chartTop + 0.5, W - PAD_X * 2 - 1, chartH - 1);

      ctx.fillStyle = P.muted; ctx.font = '600 10px ' + P.mono; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillText(
        mode === 'vljepa' ? 'cambio semántico en embedding continuo (Δs)' : 'VLM autoregresivo: decodifica token a token en cada fotograma',
        PAD_X + 8,
        chartTop + 6,
      );

      // Barras Δs alineadas con los 8 fotogramas
      const barBase = chartBot - 8;
      const barMax = chartH - 28;
      for (let i = 0; i < FRAMES.length; i++) {
        const cx = PAD_X + i * (FW + GAP) + FW / 2;
        const bh = FRAMES[i].shift * barMax;
        const fired = decodedSet.has(i);
        const col = mode === 'vlm'
          ? (FRAMES[i].shift < 0.4 ? alpha(P.bad, 0.55) : alpha(P.pred, 0.65))
          : (fired ? P.pred : alpha(P.muted, 0.34));

        ctx.fillStyle = col;
        ctx.fillRect(cx - 12, barBase - bh, 24, bh);

        if (i === curFrame) {
          ctx.strokeStyle = P.ctx; ctx.lineWidth = 2;
          ctx.strokeRect(cx - 13, barBase - bh - 1, 26, bh + 2);
        }
      }

      // Curva de embedding continuo (violeta)
      ctx.strokeStyle = alpha(P.pred, 0.85); ctx.lineWidth = 1.8;
      ctx.beginPath();
      FRAMES.forEach((f, i) => {
        const cx = PAD_X + i * (FW + GAP) + FW / 2;
        const ey = barBase - f.embedY * (barMax * 0.88);
        i === 0 ? ctx.moveTo(cx, ey) : ctx.lineTo(cx, ey);
      });
      ctx.stroke();

      // Línea de umbral ámbar en modo VL-JEPA
      if (mode === 'vljepa') {
        const ty = barBase - threshold * barMax;
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = P.tgt; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(PAD_X + 4, ty); ctx.lineTo(W - PAD_X - 4, ty); ctx.stroke();
        ctx.restore();

        ctx.fillStyle = P.tgt; ctx.font = '700 10px ' + P.mono; ctx.textAlign = 'right'; ctx.textBaseline = 'top';
        ctx.fillText(`umbral ${threshold.toFixed(2)}`, W - PAD_X - 8, chartTop + 6);
      }

      // 3. Banda inferior: descripción emitida en el fotograma activo
      const footY = 216, footH = 70;
      ctx.fillStyle = P.surface; ctx.fillRect(PAD_X, footY, W - PAD_X * 2, footH);
      ctx.strokeStyle = P.line; ctx.lineWidth = 1;
      ctx.strokeRect(PAD_X + 0.5, footY + 0.5, W - PAD_X * 2 - 1, footH - 1);

      const cur = FRAMES[curFrame];
      const cap = activeCaption;
      ctx.fillStyle = P.muted; ctx.font = '600 10.5px ' + P.mono; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillText(
        `fotograma t${cur.id} · ${
          mode === 'vlm'
            ? 'decodificación completa ejecutada'
            : cap.triggeredHere
              ? 'cambio > umbral: decodificador activado'
              : 'cambio < umbral: reutiliza embedding'
        }`,
        PAD_X + 12,
        footY + 11,
      );

      ctx.fillStyle = P.ink; ctx.font = '700 14px sans-serif'; ctx.textBaseline = 'top';
      ctx.fillText(`«${cap.text}»`, PAD_X + 12, footY + 33);

      ctx.fillStyle = mode === 'vljepa' ? P.ok : P.bad;
      ctx.font = '700 11px ' + P.mono; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.fillText(`${decodeCount} / ${FRAMES.length} decodificaciones`, W - PAD_X - 12, footY + 42);

      if (cvFocused) {
        ctx.strokeStyle = P.pred; ctx.lineWidth = 2;
        ctx.strokeRect(1.5, 1.5, W - 3, H - 3);
      }
    };

    const onClick = (e: MouseEvent) => {
      const [x] = pointerPos(cv, e);
      const idx = Math.floor((x - PAD_X) / (FW + GAP));
      if (idx >= 0 && idx < FRAMES.length) {
        playing = false;
        selectFrame(idx);
      }
    };

    cv.addEventListener('click', onClick);
    draw();

    let acc = 0;
    const stopDemo = registerDemo(
      fig,
      (dt) => {
        if (!playing) return;
        acc += dt;
        if (acc > 0.95) {
          acc = 0;
          curFrame = (curFrame + 1) % FRAMES.length;
        }
      },
      () => draw(),
    );

    return () => {
      stopDemo();
      cv.removeEventListener('click', onClick);
    };
  });
</script>

<figure class="demo" bind:this={fig}>
  <div class="demo-head">
    <h3>Decodificación selectiva en flujo continuo (VL-JEPA)</h3>
    <span class="hint">haz clic en un fotograma o ajusta el umbral semántico</span>
  </div>
  <div class="grid gap-5 xl:grid-cols-[minmax(0,1.42fr)_minmax(240px,1fr)] xl:items-start">
    <div class="min-w-0">
      <canvas
        bind:this={cv}
        tabindex="0"
        aria-label="Línea temporal de ocho fotogramas de video continuo comparando VLM autoregresivo frente a decodificación selectiva VL-JEPA. Usa flecha izquierda o derecha para inspeccionar cada fotograma y Espacio para pausar o reanudar."
        onkeydown={onCanvasKey}
        onfocus={() => { cvFocused = true; draw(); }}
        onblur={() => { cvFocused = false; draw(); }}
        class="w-full max-w-full cursor-pointer"
      ></canvas>
      <div class="legend mt-2.5">
        <span style="--c:var(--ctx)">fotograma activo</span>
        <span style="--c:var(--pred)">embedding continuo / selectivo</span>
        <span style="--c:var(--tgt)">umbral semántico</span>
        <span style="--c:var(--bad)">decodificación redundante (VLM)</span>
      </div>
    </div>

    <div class="min-w-0 space-y-3.5 border-t border-line pt-3.5 xl:border-t-0 xl:border-l xl:pt-0 xl:pl-5">
      <div>
        <div class="font-body text-[0.78rem] font-semibold text-muted">Arquitectura de video-lenguaje</div>
        <div class="[&_.controls]:mt-1.5">
          <Chips label="Arquitectura de video-lenguaje" bind:value={mode} options={[
            { value: 'vlm', label: 'VLM autoregresivo' },
            { value: 'vljepa', label: 'VL-JEPA (selectivo)' },
          ]} />
        </div>
      </div>

      <div class="controls mt-0">
        <button class="chip go" onclick={() => (playing = !playing)} aria-pressed={playing}>
          <Icon name={playing ? 'pause' : 'play'} size={14} />{playing ? 'Pausar' : 'Reproducir'}
        </button>
        <button class="chip" onclick={reset}>
          <Icon name="refresh" size={14} />Reiniciar
        </button>
      </div>

      <label class="slider" for="vljepaThr">
        umbral Δs
        <input
          id="vljepaThr"
          type="range"
          min="0.05"
          max="0.95"
          step="0.05"
          disabled={mode === 'vlm'}
          bind:value={threshold}
        />
        <b>{mode === 'vlm' ? 'off' : threshold.toFixed(2)}</b>
      </label>

      <div class="readout border-t border-line pt-3">
        <div>
          decodificaciones:
          <b style:color={mode === 'vljepa' && decodeCount <= 4 && decodeCount > 0 ? 'var(--ok)' : 'var(--ink)'}>
            {decodeCount} de {FRAMES.length}
          </b>
        </div>
        <div class="font-body text-[0.8rem] text-muted">{ratioLabel}</div>
        <div class="pt-1 font-body text-[0.8rem] leading-snug text-ink">
          {#if emittedCaptions.length === 0}
            <span class="text-muted">Ninguna descripción emitida (baja el umbral).</span>
          {:else}
            {emittedCaptions.map((c) => `t${c.frame}: «${c.text}»`).join(' · ')}
          {/if}
        </div>
      </div>
    </div>
  </div>
  <figcaption>
    Ilustración de VL-JEPA (arXiv:2512.10942). En lugar de generar texto token a token en cada fotograma, el modelo mantiene una predicción continua en el espacio de embeddings de texto
    y activa el decodificador ligero únicamente cuando ocurre un cambio semántico relevante (reduciendo las operaciones de decodificación alrededor de 3× en el paper).
  </figcaption>
</figure>
