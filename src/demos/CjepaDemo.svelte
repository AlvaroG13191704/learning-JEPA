<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import { P, alpha } from '../lib/palette';
  import { setupCanvas, pointerPos, registerDemo, reduceMotion } from '../lib/canvas';
  import Chips from '../lib/Chips.svelte';
  import Icon from '../lib/Icon.svelte';

  type Mode = 'patches' | 'objects';
  type ObjId = 'none' | 'A' | 'B' | 'C';
  interface ObjState {
    id: 'A' | 'B' | 'C';
    label: string;
    shape: 'circle' | 'box';
    x: number;
    y: number;
    r: number;
    vx: number;
    vy: number;
  }

  const W = 540, H = 270;
  const COLS = 20, ROWS = 10, CW = W / COLS, CH = H / ROWS; // 200 parches en cuadrícula
  const OBJ_ORDER: ObjId[] = ['none', 'A', 'B', 'C'];

  let mode = $state<Mode>('objects');
  let masked = $state<ObjId>('B');
  let t = $state(reduceMotion ? 0.56 : 0.12);
  let playing = $state(!reduceMotion);
  let cvFocused = $state(false);
  let statusMsg = $state('Modo objetos C-JEPA activo, bloque B oculto.');
  let fig: HTMLElement, cv: HTMLCanvasElement;
  let draw = () => {};

  /** Física determinista en 2D: la esfera A golpea al bloque B (t = 0.36), que impulsa al bloque C (t = 0.68). */
  function sceneAt(time: number): ObjState[] {
    const tc = Math.max(0, Math.min(1, time));
    // Esfera A
    let ax: number, ay: number, avx: number, avy: number;
    if (tc <= 0.36) {
      const u = tc / 0.36;
      ax = 76 + 130 * u; ay = 148; avx = 360; avy = 0;
    } else {
      const u = (tc - 0.36) / 0.64;
      const e = Math.exp(-3.1 * u);
      ax = 206 + 34 * (1 - e); ay = 148 + 8 * (1 - e); avx = 140 * e; avy = 26 * e;
    }

    // Bloque B
    let bx: number, by: number, bvx: number, bvy: number;
    if (tc <= 0.36) {
      bx = 242; by = 148; bvx = 0; bvy = 0;
    } else if (tc <= 0.68) {
      const u = (tc - 0.36) / 0.32;
      bx = 242 + 108 * u; by = 148 - 20 * u; bvx = 338; bvy = -62;
    } else {
      const u = (tc - 0.68) / 0.32;
      const e = Math.exp(-3.2 * u);
      bx = 350 + 26 * (1 - e); by = 128 - 4 * (1 - e); bvx = 90 * e; bvy = -12 * e;
    }

    // Bloque C
    let cx: number, cy: number, cvx: number, cvy: number;
    if (tc <= 0.68) {
      cx = 386; cy = 122; cvx = 0; cvy = 0;
    } else {
      const u = (tc - 0.68) / 0.32;
      const s = Math.sin((u * Math.PI) / 2);
      const c = Math.cos((u * Math.PI) / 2);
      cx = 386 + 90 * s; cy = 122 - 14 * s; cvx = 280 * c; cvy = -44 * c;
    }

    return [
      { id: 'A', label: 'Esfera A', shape: 'circle', x: ax, y: ay, r: 18, vx: avx, vy: avy },
      { id: 'B', label: 'Bloque B', shape: 'box', x: bx, y: by, r: 18, vx: bvx, vy: bvy },
      { id: 'C', label: 'Bloque C', shape: 'box', x: cx, y: cy, r: 18, vx: cvx, vy: cvy },
    ];
  }

  const inferenceText = $derived.by(() => {
    if (masked === 'none') {
      return 'Sin objeto oculto: selecciona A, B o C para evaluar el razonamiento contrafactual.';
    }
    if (mode === 'objects') {
      if (masked === 'A') return 'Contrafactual activa: deduce la trayectoria de la esfera A a partir del impulso que recibe el bloque B.';
      if (masked === 'B') return 'Contrafactual activa: deduce posición y velocidad del bloque B a partir del choque de A y el desplazamiento de C.';
      return 'Contrafactual activa: predice la velocidad del bloque C tras el impacto del bloque B.';
    }
    return 'Inferencia fragmentada: tapar parches locales oculta píxeles vecinos sin modelar el objeto ni la transferencia de impulso.';
  });

  function selectMasked(next: ObjId) {
    masked = next;
    statusMsg = next === 'none'
      ? 'Todos los objetos visibles.'
      : `Objeto ${next} oculto en modo ${mode === 'objects' ? 'C-JEPA por objetos' : 'parches densos'}.`;
    draw();
  }

  function reset() {
    t = 0;
    playing = !reduceMotion;
    draw();
  }

  function onCanvasKey(e: KeyboardEvent) {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      selectMasked(OBJ_ORDER[(OBJ_ORDER.indexOf(masked) + 1) % OBJ_ORDER.length]);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      selectMasked(OBJ_ORDER[(OBJ_ORDER.indexOf(masked) - 1 + OBJ_ORDER.length) % OBJ_ORDER.length]);
    } else if (e.key === '0') { e.preventDefault(); selectMasked('none'); }
    else if (e.key === '1') { e.preventDefault(); selectMasked('A'); }
    else if (e.key === '2') { e.preventDefault(); selectMasked('B'); }
    else if (e.key === '3') { e.preventDefault(); selectMasked('C'); }
    else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      playing = !playing;
    }
  }

  $effect(() => {
    mode;
    masked;
    t;
    untrack(() => draw());
  });

  onMount(() => {
    const ctx = setupCanvas(cv, W, H);

    function drawArrow(x1: number, y1: number, x2: number, y2: number, color: string, width = 2) {
      const dx = x2 - x1, dy = y2 - y1;
      const len = Math.hypot(dx, dy);
      if (len < 6) return;
      const ang = Math.atan2(dy, dx);
      ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = width;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - 7 * Math.cos(ang - 0.45), y2 - 7 * Math.sin(ang - 0.45));
      ctx.lineTo(x2 - 7 * Math.cos(ang + 0.45), y2 - 7 * Math.sin(ang + 0.45));
      ctx.closePath();
      ctx.fill();
    }

    function drawObjShape(o: ObjState, fill: string, stroke: string, dashed = false) {
      ctx.save();
      if (dashed) ctx.setLineDash([4, 3]);
      ctx.fillStyle = fill;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      if (o.shape === 'circle') {
        ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.roundRect(o.x - o.r, o.y - o.r, o.r * 2, o.r * 2, 4); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }

    draw = () => {
      const objs = sceneAt(t);
      const initObjs = sceneAt(0);
      ctx.fillStyle = P.bg; ctx.fillRect(0, 0, W, H);

      // Superficie de la mesa
      ctx.strokeStyle = P.line; ctx.lineWidth = 1;
      ctx.strokeRect(12.5, 28.5, W - 25, H - 56);

      // Destello de impacto en colisiones
      if (Math.abs(t - 0.36) < 0.06) {
        const k = 1 - Math.abs(t - 0.36) / 0.06;
        ctx.strokeStyle = alpha(P.pred, k * 0.7); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(224, 148, 12 + (1 - k) * 18, 0, Math.PI * 2); ctx.stroke();
      }
      if (Math.abs(t - 0.68) < 0.06) {
        const k = 1 - Math.abs(t - 0.68) / 0.06;
        ctx.strokeStyle = alpha(P.pred, k * 0.7); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(368, 125, 12 + (1 - k) * 18, 0, Math.PI * 2); ctx.stroke();
      }

      if (mode === 'patches') {
        // Cuadrícula densa de 20 × 10 = 200 parches
        ctx.strokeStyle = alpha(P.ctx, 0.2); ctx.lineWidth = 1;
        for (let c = 1; c < COLS; c++) { ctx.beginPath(); ctx.moveTo(c * CW, 0); ctx.lineTo(c * CW, H); ctx.stroke(); }
        for (let r = 1; r < ROWS; r++) { ctx.beginPath(); ctx.moveTo(0, r * CH); ctx.lineTo(W, r * CH); ctx.stroke(); }
      } else {
        // Arcos relacionales entre las 3 ranuras de objeto
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = alpha(P.pred, 0.42); ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(objs[0].x, objs[0].y - 26);
        ctx.quadraticCurveTo((objs[0].x + objs[1].x) / 2, 74, objs[1].x, objs[1].y - 26);
        ctx.moveTo(objs[1].x, objs[1].y - 26);
        ctx.quadraticCurveTo((objs[1].x + objs[2].x) / 2, 66, objs[2].x, objs[2].y - 26);
        ctx.stroke();
        ctx.restore();
      }

      // Dibujar objetos visibles
      for (const o of objs) {
        if (o.id === masked) continue;
        drawObjShape(o, alpha(P.ctx, 0.24), P.ctx);
        ctx.fillStyle = P.ctx; ctx.font = '700 12px ' + P.mono; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(o.id, o.x, o.y);

        if (mode === 'objects') {
          // Marco de ranura latente alrededor del objeto
          ctx.strokeStyle = alpha(P.ctx, 0.65); ctx.lineWidth = 1.2;
          ctx.strokeRect(o.x - o.r - 5, o.y - o.r - 5, (o.r + 5) * 2, (o.r + 5) * 2);
          ctx.fillStyle = P.ctx; ctx.font = '600 10px ' + P.mono; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
          ctx.fillText('obj ' + o.id, o.x, o.y - o.r - 8);
          if (Math.hypot(o.vx, o.vy) > 25) {
            drawArrow(o.x, o.y, o.x + o.vx * 0.13, o.y + o.vy * 0.13, P.ctx, 1.8);
          }
        }
      }

      // Dibujar objeto oculto + comportamiento del predictor según modo
      if (masked !== 'none') {
        const real = objs.find((o) => o.id === masked)!;
        const init = initObjs.find((o) => o.id === masked)!;

        if (mode === 'patches') {
          // Máscara de bloques de parches alrededor de la posición inicial/media del objeto
          const gx0 = Math.max(0, Math.min(COLS - 4, Math.floor((init.x - CW) / CW)));
          const gy0 = Math.max(1, Math.min(ROWS - 4, Math.floor((init.y - CH) / CH)));
          const pw = 4, ph = 3;
          for (let dy = 0; dy < ph; dy++) for (let dx = 0; dx < pw; dx++) {
            const px = (gx0 + dx) * CW, py = (gy0 + dy) * CH;
            ctx.fillStyle = P.surface; ctx.fillRect(px, py, CW, CH);
            ctx.fillStyle = alpha(P.tgt, 0.3); ctx.fillRect(px, py, CW, CH);
            ctx.strokeStyle = P.tgt; ctx.lineWidth = 1.4; ctx.strokeRect(px + 0.7, py + 0.7, CW - 1.4, CH - 1.4);
          }
          // Predicción local fragmentada (pierde el desplazamiento tras el impacto)
          const guessX = init.x + (real.x - init.x) * 0.22;
          const guessY = init.y + (real.y - init.y) * 0.22;
          drawObjShape({ ...real, x: guessX, y: guessY }, alpha(P.pred, 0.16), alpha(P.pred, 0.65), true);
          ctx.fillStyle = P.tgt; ctx.font = '700 11px ' + P.mono; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
          ctx.fillText('parches ocultos (?)', (gx0 + pw / 2) * CW, gy0 * CH - 4);
        } else {
          // C-JEPA: ranura de objeto oculta en ámbar + trayectoria contrafactual predicha en violeta
          ctx.save();
          ctx.setLineDash([3, 3]);
          ctx.strokeStyle = alpha(P.pred, 0.85); ctx.lineWidth = 2;
          ctx.beginPath();
          for (let s = 0; s <= 24; s++) {
            const p = sceneAt(s / 24).find((o) => o.id === masked)!;
            s === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
          }
          ctx.stroke();
          ctx.restore();

          // Caja de máscara del objeto objetivo (ámbar) en su posición real oculta
          ctx.save();
          ctx.setLineDash([5, 3]);
          ctx.fillStyle = alpha(P.tgt, 0.16);
          ctx.strokeStyle = P.tgt; ctx.lineWidth = 2;
          ctx.fillRect(real.x - real.r - 7, real.y - real.r - 7, (real.r + 7) * 2, (real.r + 7) * 2);
          ctx.strokeRect(real.x - real.r - 7, real.y - real.r - 7, (real.r + 7) * 2, (real.r + 7) * 2);
          ctx.restore();

          // Fantasma contrafactual predicho en violeta
          drawObjShape(real, alpha(P.pred, 0.28), P.pred, true);
          ctx.fillStyle = P.pred; ctx.font = '700 12px ' + P.mono; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(real.id + '?', real.x, real.y);

          if (Math.hypot(real.vx, real.vy) > 25) {
            drawArrow(real.x, real.y, real.x + real.vx * 0.14, real.y + real.vy * 0.14, P.pred, 2.2);
          }
          ctx.fillStyle = P.tgt; ctx.font = '700 10.5px ' + P.mono; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
          ctx.fillText('objetivo oculto · predicción contrafactual', W / 2, H - 8);
        }
      }

      // Cabecera y pie sobre canvas
      ctx.fillStyle = P.muted; ctx.font = '600 11px ' + P.mono; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillText(
        mode === 'objects' ? 'tokens activos: 3 objetos (≈ 1,5 %)' : 'tokens activos: 200 parches (20 × 10)',
        16,
        8,
      );
      ctx.textAlign = 'right';
      ctx.fillText(`t = ${t.toFixed(2)}`, W - 16, 8);

      if (cvFocused) {
        ctx.strokeStyle = P.pred; ctx.lineWidth = 2;
        ctx.strokeRect(1.5, 1.5, W - 3, H - 3);
      }
    };

    const onClick = (e: MouseEvent) => {
      const [x, y] = pointerPos(cv, e);
      const objs = sceneAt(t);
      let hit: ObjId | null = null;
      for (const o of objs) {
        if (Math.hypot(x - o.x, y - o.y) <= o.r + 14) { hit = o.id; break; }
      }
      if (hit) {
        selectMasked(masked === hit ? 'none' : hit);
      }
    };

    cv.addEventListener('click', onClick);
    draw();

    const stopDemo = registerDemo(
      fig,
      (dt) => {
        if (!playing) return;
        const next = t + dt * 0.24;
        t = next > 1 ? 0 : next;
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
    <h3>Enmascaramiento por objetos (C-JEPA)</h3>
    <span class="hint">haz clic en un objeto o usa flechas para ocultarlo</span>
  </div>
  <div class="grid gap-5 xl:grid-cols-[minmax(0,1.28fr)_minmax(240px,1fr)] xl:items-start">
    <div class="min-w-0">
      <canvas
        bind:this={cv}
        tabindex="0"
        aria-label="Escena causal con tres objetos en colisión. Pulsa flecha izquierda o derecha para cambiar el objeto oculto y Espacio para pausar o reanudar."
        onkeydown={onCanvasKey}
        onfocus={() => { cvFocused = true; draw(); }}
        onblur={() => { cvFocused = false; draw(); }}
        class="w-full max-w-full cursor-pointer"
      ></canvas>
      <div class="legend mt-2.5">
        <span style="--c:var(--ctx)">contexto visible</span>
        <span style="--c:var(--tgt)">objetivo oculto</span>
        <span style="--c:var(--pred)">predicción contrafactual</span>
      </div>
    </div>

    <div class="min-w-0 space-y-3.5 border-t border-line pt-3.5 xl:border-t-0 xl:border-l xl:pt-0 xl:pl-5">
      <div>
        <div class="font-body text-[0.78rem] font-semibold text-muted">Representación</div>
        <div class="[&_.controls]:mt-1.5">
          <Chips label="Representación" bind:value={mode} options={[
            { value: 'patches', label: 'Parches (I/V-JEPA)' },
            { value: 'objects', label: 'Objetos (C-JEPA)' },
          ]} />
        </div>
      </div>

      <div>
        <div class="font-body text-[0.78rem] font-semibold text-muted">Objeto oculto</div>
        <div class="[&_.controls]:mt-1.5">
          <Chips label="Objeto oculto" bind:value={masked} options={[
            { value: 'none', label: 'Ninguno' },
            { value: 'A', label: 'Esfera A' },
            { value: 'B', label: 'Bloque B' },
            { value: 'C', label: 'Bloque C' },
          ]} />
        </div>
      </div>

      <div class="controls mt-0 pt-1">
        <button class="chip go" onclick={() => (playing = !playing)} aria-pressed={playing}>
          <Icon name={playing ? 'pause' : 'play'} size={14} />{playing ? 'Pausar' : 'Reproducir'}
        </button>
        <button class="chip" onclick={reset}>
          <Icon name="refresh" size={14} />Reiniciar
        </button>
      </div>

      <label class="slider" for="cjepaTime">
        instante
        <input
          id="cjepaTime"
          type="range"
          min="0"
          max="1"
          step="0.02"
          value={t}
          oninput={(e) => { playing = false; t = +e.currentTarget.value; }}
        />
        <b>{t.toFixed(2)}</b>
      </label>

      <div class="readout border-t border-line pt-3">
        <div>
          tokens:
          <b>{mode === 'objects' ? '3 objetos (≈ 1,5 %)' : '200 parches (20 × 10)'}</b>
        </div>
        <div class="font-body text-[0.82rem] leading-snug">
          <b style:color={masked === 'none' ? 'var(--ink)' : mode === 'objects' ? 'var(--ok)' : 'var(--bad)'}>
            {inferenceText}
          </b>
        </div>
      </div>
    </div>
  </div>
  <div class="sr-only" aria-live="polite">{statusMsg}</div>
  <figcaption>
    Simulación conceptual de Causal-JEPA (arXiv:2602.11389). Al sustituir parches densos por ranuras de objetos y ocultar un objeto completo,
    el predictor solo utiliza cerca de un 1 % de las características latentes y debe deducir la dinámica faltante a partir de las interacciones con el resto de la escena.
  </figcaption>
</figure>
