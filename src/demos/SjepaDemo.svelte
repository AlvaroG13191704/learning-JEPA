<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import { P, alpha } from '../lib/palette';
  import { setupCanvas, registerDemo, reduceMotion, gauss } from '../lib/canvas';
  import Chips from '../lib/Chips.svelte';
  import Icon from '../lib/Icon.svelte';

  /*
    Plano 2D = espacio de representaciones de la zona tapada.
    Zona ambigua: lo oculto puede ser "perro" (A) o "gato" (B). Zona clara: siempre "cielo".
    Predictor determinista (I-JEPA, pérdida L2): aprende el promedio de los objetivos posibles.
    S-JEPA: muestrea z del prior y el predictor g(s_x, z) lleva cada z a una completación distinta.
  */
  const W = 560, H = 300, S = 70, OX = W / 2, OY = H / 2 + 6;
  type Zone = 'ambig' | 'clear';
  let zone = $state<Zone>('ambig');
  let n = $state(20);
  let fig: HTMLElement, cv: HTMLCanvasElement;
  let draw = () => {};
  let shown = 0; // cuántas muestras ya se ven (para animarlas)

  const modes = $derived(zone === 'ambig'
    ? [{ c: [-1.55, 0.55], name: 'perro' }, { c: [1.45, -0.45], name: 'gato' }]
    : [{ c: [0.1, 0.25], name: 'cielo' }, { c: [0.1, 0.25], name: 'cielo' }]);
  const spread = $derived(zone === 'ambig' ? 0.22 : 0.12);

  // objetivos reales que el modelo vio en el entrenamiento (mitad de cada modo)
  let targets: number[][] = [];
  // ruido fijo por muestra, para que cambiar N no mueva los puntos ya dibujados
  let eps = $state.raw<number[][]>([]);
  function resample() {
    eps = Array.from({ length: 50 }, () => [gauss(), gauss(), gauss()]);
    shown = reduceMotion ? 50 : 0;
  }
  resample();

  const samples = $derived.by(() => {
    const out: number[][] = [];
    for (let i = 0; i < n; i++) {
      const [z, e1, e2] = eps[i];
      const t = 1 / (1 + Math.exp(-8 * z)); // g(s_x, z): z negativo → A, z positivo → B
      const [a, b] = modes;
      out.push([a.c[0] * (1 - t) + b.c[0] * t + e1 * spread * 0.6, a.c[1] * (1 - t) + b.c[1] * t + e2 * spread * 0.6]);
    }
    return out;
  });
  const mean = $derived([(modes[0].c[0] + modes[1].c[0]) / 2, (modes[0].c[1] + modes[1].c[1]) / 2]);
  const U = $derived.by(() => {
    const s = samples;
    const mx = s.reduce((a, p) => a + p[0], 0) / s.length, my = s.reduce((a, p) => a + p[1], 0) / s.length;
    return s.reduce((a, p) => a + (p[0] - mx) ** 2 + (p[1] - my) ** 2, 0) / s.length;
  });
  const distMean = $derived(Math.hypot(mean[0] - modes[0].c[0], mean[1] - modes[0].c[1]));

  $effect(() => {
    void zone;
    const curModes = modes;
    const curSpread = spread;
    untrack(() => {
      targets = Array.from({ length: 40 }, (_, i) => {
        const m = curModes[i % 2].c;
        return [m[0] + gauss() * curSpread, m[1] + gauss() * curSpread];
      });
      draw();
    });
  });
  $effect(() => {
    void samples;
    untrack(() => draw());
  });

  onMount(() => {
    const ctx = setupCanvas(cv, W, H);
    const X = (x: number) => OX + x * S, Y = (y: number) => OY - y * S;
    draw = () => {
      ctx.fillStyle = P.bg; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = P.line; ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 35) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 35) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      // objetivos reales (lo que de verdad había detrás de la máscara)
      ctx.fillStyle = alpha(P.tgt, 0.35);
      for (const p of targets) { ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), 4, 0, 7); ctx.fill(); }
      ctx.fillStyle = P.tgt; ctx.font = '700 12px sans-serif'; ctx.textAlign = 'center';
      if (zone === 'ambig') for (const m of modes) ctx.fillText(m.name, X(m.c[0]), Y(m.c[1]) - 34);
      else ctx.fillText('cielo', X(modes[0].c[0]), Y(modes[0].c[1]) - 30);
      // S-JEPA: muestras del prior
      const k = Math.min(n, Math.floor(shown));
      ctx.fillStyle = P.pred;
      for (let i = 0; i < k; i++) { const p = samples[i]; ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), 4.5, 0, 7); ctx.fill(); }
      // I-JEPA determinista: el promedio
      const mx = X(mean[0]), my = Y(mean[1]);
      ctx.strokeStyle = P.ink; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(mx - 7, my - 7); ctx.lineTo(mx + 7, my + 7); ctx.moveTo(mx + 7, my - 7); ctx.lineTo(mx - 7, my + 7); ctx.stroke();
      ctx.fillStyle = P.ink; ctx.font = '11px sans-serif';
      ctx.fillText(zone === 'ambig' ? 'promedio: ni perro ni gato' : 'promedio', mx, my + 24);
    };
    draw();
    return registerDemo(fig, (dt) => {
      if (shown < n) { shown = Math.min(n, shown + dt * 30); draw(); }
    }, () => draw());
  });
</script>

<figure class="demo" bind:this={fig}>
  <div class="demo-head"><h3>Un futuro o muchos futuros posibles</h3><span class="hint">cada punto violeta es un z distinto</span></div>
  <canvas bind:this={cv} aria-label="Espacio de representaciones: objetivos reales, el promedio de I-JEPA y las muestras de S-JEPA" class="max-w-full"></canvas>
  <div class="legend mt-2">
    <span style="--c:var(--tgt)">lo que de verdad había detrás de la máscara</span>
    <div class="inline-flex items-center gap-1.5">
      <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" class="shrink-0 max-w-full">
        <path d="M2 2L8 8M8 2L2 8" stroke="var(--ink)" stroke-width="2" stroke-linecap="round" />
      </svg>
      I-JEPA: una sola predicción
    </div>
    <span style="--c:var(--pred)">S-JEPA: una predicción por cada z del prior</span>
  </div>
  <Chips label="Qué hay detrás de la máscara" bind:value={zone} options={[
    { value: 'ambig', label: 'Zona ambigua (¿perro o gato?)' },
    { value: 'clear', label: 'Zona clara (cielo)' },
  ]} />
  <div class="controls">
    <label class="slider" for="sjN">muestras de z <input id="sjN" type="range" min="1" max="50" step="1" bind:value={n} /> <b class="text-ink">{n}</b></label>
    <button class="chip go" onclick={() => { resample(); draw(); }}>
      <Icon name="refresh" size={14} />Muestrear otra vez
    </button>
  </div>
  <div class="readout mt-2">
    <div>incertidumbre de S-JEPA <span class="font-body text-[0.82rem] text-muted">(varianza de las muestras)</span> <b>{U.toFixed(2)}</b></div>
    <div>incertidumbre de I-JEPA <b>0.00</b> <span class="font-body text-[0.82rem] text-muted">(siempre: no tiene z aleatorio)</span></div>
    <div>distancia del promedio al objetivo más cercano <b style:color={distMean > 0.6 ? 'var(--bad)' : 'var(--ink)'}>{distMean.toFixed(2)}</b></div>
  </div>
  <figcaption>
    {#if zone === 'ambig'}Con pérdida L2 y una sola salida, lo mejor que puede hacer un predictor determinista es apuntar al promedio. Ese punto no se parece a ninguna respuesta real. S-JEPA reparte sus muestras entre las dos opciones, y la dispersión dice "aquí no estoy seguro".
    {:else}Cuando lo oculto es predecible, las muestras se juntan y la varianza baja. El paper mide justo eso: sus completaciones varían unas cuatro veces más en zonas ambiguas que en cielo o pasto.{/if}
    Simplificación en 2D: en el paper z es un vector de 128 números por imagen.
  </figcaption>
</figure>
