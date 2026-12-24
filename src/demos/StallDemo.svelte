<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import { P, alpha } from '../lib/palette';
  import { setupCanvas, registerDemo, reduceMotion } from '../lib/canvas';
  import Chips from '../lib/Chips.svelte';
  import Icon from '../lib/Icon.svelte';

  /*
    Juguete de "Stuck in Place". El agente debe empujar un bloque hasta la meta.
    En cada paso de MPC el planificador elige entre dos tipos de plan:
      - "quedarse": el agente va y vuelve; el bloque no se mueve (progreso real 0).
      - "empujar": el agente empuja; el bloque avanza PUSH.
    El modelo del mundo se equivoca en un caso: cree que "quedarse" también avanza (PRED_IDLE).
    Base: descenso de gradiente con arranque en caliente. Si el plan anterior era "quedarse", el nuevo también (punto fijo).
    Memoria: guarda el error real − predicho y lo suma a las predicciones parecidas (kernel gaussiano).
    Reinicio: cada replanificación arranca de un plan al azar.
  */
  const W = 560, H = 300, D0 = 8, PUSH = 0.4, PRED_IDLE = 0.5, STEPS = 30, SIG = 1;
  type Mode = 'base' | 'mem' | 'reinit';
  type Rec = { kind: 'idle' | 'push'; D: number; pred: number };
  let mode = $state<Mode>('base');
  let running = $state(false);
  let hist = $state.raw<Rec[]>([]);
  let rate = $state<string>('–');
  let fig: HTMLElement, cv: HTMLCanvasElement;
  let draw = () => {};
  let phase = 1;

  const D = $derived(hist.length ? Math.max(0, hist[hist.length - 1].D) : D0);
  const done = $derived(D <= 0 || hist.length >= STEPS);
  const stalls = $derived(hist.filter((h) => h.kind === 'idle').length);

  /** Un episodio completo o un paso. mem: residuos guardados [posición del bloque, error]. */
  function choose(m: Mode, prev: Rec['kind'] | null, d: number, mem: number[][]): Rec['kind'] {
    if (m === 'mem') {
      let corr = 0, wsum = 0;
      for (const [x, r] of mem) { const w = Math.exp(-((x - d) ** 2) / (2 * SIG * SIG)); corr += w * r; wsum += w; }
      const idle = PRED_IDLE + (wsum > 0 ? corr / Math.max(1, wsum) : 0);
      return idle > PUSH ? 'idle' : 'push';
    }
    if (m === 'reinit' && prev !== null) return Math.random() < 0.72 ? 'push' : 'idle';
    // base (y primer paso de reinit): arranque en caliente desde el plan anterior
    if (prev === 'idle') return 'idle';
    return Math.random() < 0.06 ? 'idle' : 'push';
  }
  function stepState(m: Mode, h: Rec[], mem: number[][]): Rec {
    const d = h.length ? h[h.length - 1].D : D0;
    const prev = h.length ? h[h.length - 1].kind : null;
    const kind = choose(m, prev, d, mem);
    const pred = kind === 'idle' ? PRED_IDLE : PUSH;
    const real = kind === 'idle' ? 0 : PUSH;
    if (kind === 'idle') mem.push([d, real - pred]);
    return { kind, D: +(d - real).toFixed(3), pred: +(d - pred).toFixed(3) };
  }
  let memory: number[][] = [];
  function stepOnce() {
    if (done) { running = false; return; }
    hist = [...hist, stepState(mode, hist, memory)];
    phase = reduceMotion ? 1 : 0;
    if (done) running = false;
  }
  function reset() { hist = []; memory = []; running = false; phase = 1; rate = '–'; }
  function many() {
    let ok = 0;
    for (let e = 0; e < 200; e++) {
      const h: Rec[] = [], mem: number[][] = [];
      while (h.length < STEPS && (h.length ? h[h.length - 1].D : D0) > 0) h.push(stepState(mode, h, mem));
      if (h[h.length - 1].D <= 0) ok++;
    }
    rate = Math.round(ok / 2) + ' %';
  }
  $effect(() => {
    void mode;
    untrack(() => reset());
  });
  $effect(() => {
    void hist;
    untrack(() => draw());
  });

  onMount(() => {
    const ctx = setupCanvas(cv, W, H);
    const TX0 = 40, TX1 = W - 40, TY = 62;
    const bx = (d: number) => TX1 - 30 - (d / D0) * (TX1 - TX0 - 90);
    // gráfica
    const GX0 = 46, GX1 = W - 16, GY0 = 118, GY1 = H - 26;
    const gx = (t: number) => GX0 + (t / STEPS) * (GX1 - GX0);
    const gy = (d: number) => GY1 - (Math.max(-2, d) + 2) / (D0 + 2) * (GY1 - GY0);
    draw = () => {
      ctx.fillStyle = P.bg; ctx.fillRect(0, 0, W, H);
      // pista
      ctx.fillStyle = P.line; ctx.fillRect(TX0, TY + 16, TX1 - TX0, 3);
      ctx.fillStyle = alpha(P.ok, 0.25); ctx.fillRect(TX1 - 44, TY - 24, 34, 42);
      ctx.fillStyle = P.ok; ctx.font = '700 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('meta', TX1 - 27, TY - 30);
      const last = hist[hist.length - 1];
      const prevD = hist.length > 1 ? hist[hist.length - 2].D : D0;
      const t = Math.min(1, phase);
      const curD = last ? (last.kind === 'push' ? prevD + (last.D - prevD) * t : last.D) : D0;
      const xb = bx(Math.max(0, curD));
      ctx.fillStyle = P.tgt; ctx.fillRect(xb - 12, TY - 8, 24, 24);
      let xa = xb - 24;
      if (last && last.kind === 'idle') xa -= Math.sin(t * Math.PI) * 46; // va y vuelve
      ctx.fillStyle = P.ctx; ctx.beginPath(); ctx.arc(xa, TY + 4, 10, 0, 7); ctx.fill();
      ctx.fillStyle = P.muted; ctx.font = '11px sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(last ? (last.kind === 'idle' ? 'plan: ir y volver (el bloque no se mueve)' : 'plan: empujar') : 'listo', TX0, TY + 40);
      // ejes
      ctx.strokeStyle = P.line; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(GX0, GY0); ctx.lineTo(GX0, GY1); ctx.lineTo(GX1, GY1); ctx.stroke();
      ctx.strokeStyle = P.muted; ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(GX1 - 5, GY1 - 3); ctx.lineTo(GX1, GY1); ctx.lineTo(GX1 - 5, GY1 + 3);
      ctx.stroke();
      ctx.fillStyle = P.muted; ctx.font = '10px sans-serif'; ctx.textAlign = 'right';
      ctx.fillText('distancia', GX0 - 4, GY0 + 4); ctx.fillText('a la meta', GX0 - 4, GY0 + 15);
      ctx.textAlign = 'center'; ctx.fillText('pasos de MPC', (GX0 + GX1) / 2, H - 8);
      // lo que el modelo esperaba (violeta) y lo real (ámbar)
      ctx.strokeStyle = alpha(P.ok, 0.6); ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(GX0, gy(0)); ctx.lineTo(GX1, gy(0)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = P.ok; ctx.textAlign = 'left'; ctx.fillText('meta', GX1 - 28, gy(0) - 4);
      // creencia acumulada: lo que el modelo creía haber avanzado, paso tras paso
      let E = D0;
      for (let i = 0; i < hist.length; i++) {
        const h = hist[i], d0 = i ? hist[i - 1].D : D0;
        E -= d0 - h.pred;
        if (E < h.D - 0.05) {
          ctx.strokeStyle = alpha(P.bad, 0.55); ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]);
          ctx.beginPath(); ctx.moveTo(gx(i + 1), gy(E)); ctx.lineTo(gx(i + 1), gy(h.D)); ctx.stroke(); ctx.setLineDash([]);
        }
        ctx.fillStyle = P.pred; ctx.beginPath(); ctx.arc(gx(i + 1), gy(E), 3, 0, 7); ctx.fill();
        ctx.strokeStyle = P.tgt; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(gx(i), gy(d0)); ctx.lineTo(gx(i + 1), gy(h.D)); ctx.stroke();
      }
    };
    draw();
    let timer = 0;
    return registerDemo(fig, (dt) => {
      let dirty = false;
      if (phase < 1) { phase = Math.min(1, phase + dt / 0.35); dirty = true; }
      if (running) { timer += dt; if (timer > (reduceMotion ? 0.15 : 0.42)) { timer = 0; stepOnce(); } }
      if (dirty) draw();
    }, () => draw());
  });
</script>

<figure class="demo" bind:this={fig}>
  <div class="demo-head"><h3>El planificador se atasca y cree que avanza</h3><span class="hint">elige un planificador y ejecuta</span></div>
  <canvas bind:this={cv} aria-label="Un agente empuja un bloque hacia la meta; gráfica de distancia real y esperada por el modelo" class="max-w-full"></canvas>
  <div class="legend mt-2">
    <span style="--c:var(--tgt)">distancia real del bloque a la meta</span>
    <span style="--c:var(--pred)">lo que el modelo cree haber avanzado (acumulado)</span>
    <span style="--c:var(--bad)">brecha: el modelo cree que avanza</span>
  </div>
  <Chips label="Planificador" bind:value={mode} options={[
    { value: 'base', label: 'Base (arranque en caliente)' },
    { value: 'mem', label: 'Unstick: memoria de residuos' },
    { value: 'reinit', label: 'Unstick: reinicio aleatorio' },
  ]} />
  <div class="controls">
    <button class="chip go" onclick={() => { if (done) reset(); running = !running; }}>
      <Icon name={running ? 'pause' : 'play'} size={14} />{running ? 'Pausar' : 'Ejecutar episodio'}
    </button>
    <button class="chip" onclick={reset}>
      <Icon name="refresh" size={14} />Reiniciar
    </button>
    <button class="chip" onclick={many}>Repetir 200 episodios</button>
  </div>
  <div class="readout mt-2">
    <div>paso <b>{hist.length}</b> de {STEPS} · pasos atascados <b>{stalls}</b> · {D <= 0 ? 'meta alcanzada' : done ? 'sin tiempo: fallo' : hist.length ? 'en curso' : 'listo'}</div>
    <div>éxito en 200 episodios <b>{rate}</b></div>
  </div>
  <figcaption>
    {#if mode === 'base'}El modelo cree que "ir y volver" también acerca el bloque. Cuando el planificador cae en ese plan, el estado casi no cambia, y el arranque en caliente devuelve el mismo plan. Es un punto fijo: el bucle se repite hasta que se acaba el tiempo.
    {:else if mode === 'mem'}Tras un paso atascado, la memoria guarda el error (real − predicho). En estados parecidos lo suma a la predicción. Ahora "ir y volver" ya no parece avanzar y el planificador empuja. Los pesos del modelo no cambian.
    {:else}Cada replanificación empieza de un plan al azar. No corrige el modelo, pero rompe el punto fijo: a veces el planificador cae en "empujar" y escapa.{/if}
    Juguete con números inventados: solo reproduce el mecanismo, no las cifras del paper.
  </figcaption>
</figure>
