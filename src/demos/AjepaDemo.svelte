<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import { P, alpha } from '../lib/palette';
  import { setupCanvas, registerDemo, reduceMotion } from '../lib/canvas';
  import Icon from '../lib/Icon.svelte';

  const W = 560, H = 220, T = 112, F = 44, cw = W / T, ch = H / F;
  const PT = 8, PF = 4, GT = T / PT, GF = F / PF; // parches de 8×4 celdas -> cuadrícula 14×11
  let progress = $state(15);
  let playing = $state(!reduceMotion);
  let kind = $state('–');
  let maskedPct = $state(0);
  let fig: HTMLElement, cv: HTMLCanvasElement;
  let mask = new Set<string>();
  let acc = 0;
  let draw = () => {};

  // Espectrograma sintético: armónicos de una voz que sube y baja, con un formante y pausas.
  const spec: number[][] = [];
  for (let t = 0; t < T; t++) {
    const col: number[] = [];
    const f0 = 5 + 2.5 * Math.sin(t / 14) + (t > 60 ? 2 : 0), on = t % 38 < 30 ? 1 : 0.15;
    for (let f = 0; f < F; f++) {
      let v = 0.05 + 0.05 * Math.random();
      for (let k = 1; k < 7; k++) v += on * Math.exp(-((f - f0 * k) ** 2) / 1.2) * (1 / k) * (0.8 + 0.2 * Math.sin(t / 5 + k));
      v += on * 0.25 * Math.exp(-((f - 26 - 4 * Math.sin(t / 9)) ** 2) / 14);
      col.push(Math.min(1, v));
    }
    spec.push(col);
  }

  /** Currículo: cuanto más avanzado el entrenamiento, más probable una máscara de franjas de tiempo o de frecuencia. */
  function sample() {
    const p = progress / 100;
    mask = new Set();
    if (Math.random() < p * 0.9) {
      if (Math.random() < 0.5) {
        kind = 'franjas de tiempo (instantes completos)';
        let n = 0;
        while (n < 5) {
          const s = Math.floor(Math.random() * (GT - 1)), w = 1 + Math.floor(Math.random() * 2);
          for (let x = s; x < s + w; x++) for (let y = 0; y < GF; y++) mask.add(x + ',' + y);
          n += w;
        }
      } else {
        kind = 'bandas de frecuencia (tonos completos)';
        for (let n = 0; n < 4; n++) {
          const s = Math.floor(Math.random() * GF);
          for (let x = 0; x < GT; x++) mask.add(x + ',' + s);
        }
      }
    } else {
      kind = 'parches aleatorios';
      for (let x = 0; x < GT; x++) for (let y = 0; y < GF; y++) if (Math.random() < 0.4) mask.add(x + ',' + y);
    }
    maskedPct = Math.round((mask.size / (GT * GF)) * 100);
    acc = 0;
    draw();
  }

  function togglePlay() {
    playing = !playing;
    acc = 0;
  }

  $effect(() => {
    progress;
    untrack(() => sample());
  });

  onMount(() => {
    const ctx = setupCanvas(cv, W, H);
    draw = () => {
      ctx.fillStyle = P.bg; ctx.fillRect(0, 0, W, H);
      for (let t = 0; t < T; t++) for (let f = 0; f < F; f++) {
        ctx.fillStyle = alpha(P.ctx, Math.pow(spec[t][f], 0.8));
        ctx.fillRect(t * cw, H - (f + 1) * ch, cw + 0.4, ch + 0.4);
      }
      for (const k of mask) {
        const [x, y] = k.split(',').map(Number);
        ctx.fillStyle = P.surface; ctx.fillRect(x * PT * cw, H - (y + 1) * PF * ch, PT * cw, PF * ch);
        ctx.fillStyle = alpha(P.tgt, 0.35); ctx.fillRect(x * PT * cw, H - (y + 1) * PF * ch, PT * cw, PF * ch);
      }
      ctx.strokeStyle = alpha(P.ink, 0.1); ctx.lineWidth = 1;
      for (let x = 1; x < GT; x++) { ctx.beginPath(); ctx.moveTo(x * PT * cw, 0); ctx.lineTo(x * PT * cw, H); ctx.stroke(); }
      for (let y = 1; y < GF; y++) { ctx.beginPath(); ctx.moveTo(0, H - y * PF * ch); ctx.lineTo(W, H - y * PF * ch); ctx.stroke(); }

      // Etiquetas de ejes con flechas vectoriales nítidas
      ctx.fillStyle = alpha(P.surface, 0.84);
      ctx.fillRect(W - 78, H - 20, 74, 16);
      ctx.fillStyle = P.ink; ctx.strokeStyle = P.ink; ctx.lineWidth = 1.2;
      ctx.font = '600 11px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillText('tiempo', W - 72, H - 8);
      ctx.beginPath(); ctx.moveTo(W - 28, H - 12); ctx.lineTo(W - 10, H - 12);
      ctx.moveTo(W - 14, H - 15); ctx.lineTo(W - 10, H - 12); ctx.lineTo(W - 14, H - 9); ctx.stroke();

      ctx.save();
      ctx.translate(15, 96);
      ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = alpha(P.surface, 0.84);
      ctx.fillRect(-4, -12, 86, 16);
      ctx.fillStyle = P.ink;
      ctx.fillText('frecuencia', 0, 0);
      ctx.beginPath(); ctx.moveTo(62, -4); ctx.lineTo(78, -4);
      ctx.moveTo(74, -7); ctx.lineTo(78, -4); ctx.lineTo(74, -1); ctx.stroke();
      ctx.restore();
    };
    sample();
    return registerDemo(
      fig,
      (dt) => {
        if (!playing) return;
        acc += dt;
        if (acc > 1.6) { acc = 0; sample(); }
      },
      () => draw(),
    );
  });
</script>

<figure class="demo" bind:this={fig}>
  <div class="demo-head">
    <h3>El currículo de máscaras</h3>
    <span class="hint">ajusta el progreso o pausa el muestreo</span>
  </div>
  <canvas bind:this={cv} aria-label="Espectrograma de audio con máscaras de tiempo y frecuencia" class="max-w-full"></canvas>
  <div class="controls">
    <label class="slider" for="ajT">
      progreso del entrenamiento
      <input type="range" id="ajT" min="0" max="100" bind:value={progress} />
      <b>{progress} %</b>
    </label>
  </div>
  <div class="controls">
    <button class="chip go" onclick={togglePlay} aria-pressed={playing}>
      <Icon name={playing ? 'pause' : 'play'} size={14} />{playing ? 'Pausar muestreo' : 'Reanudar muestreo'}
    </button>
    <button class="chip" onclick={sample}>
      <Icon name="refresh" size={14} />Nueva máscara
    </button>
  </div>
  <div class="readout mt-2">
    <div>tipo de máscara: <b>{kind}</b></div>
    <div>superficie oculta: <b>{maskedPct} %</b> · muestreo automático: <b>{playing ? 'activo' : 'pausado'}</b></div>
  </div>
  <figcaption>Eje horizontal: tiempo. Eje vertical: frecuencia (graves abajo). Al avanzar el entrenamiento, aumenta la probabilidad de tapar franjas completas de tiempo o de frecuencia.</figcaption>
</figure>
