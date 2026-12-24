<script lang="ts">
  import { onMount } from 'svelte';
  import { P, alpha } from '../lib/palette';
  import { setupCanvas, pointerPos, registerDemo, reduceMotion, gauss } from '../lib/canvas';
  import Icon from '../lib/Icon.svelte';

  // Planificación con el método de entropía cruzada (CEM), como V-JEPA 2-AC pero en 2D.
  const W = 480, H = 300, NS = 40, HZ = 5, K = 6, ITERS = 3, MAXA = 22;
  type Pt = [number, number];
  type Cand = { seq: Pt[]; path: Pt[]; e: number };

  const PRESETS: { label: string; pt: Pt }[] = [
    { label: 'Meta arriba', pt: [400, 76] },
    { label: 'Meta centro', pt: [260, 150] },
    { label: 'Meta abajo', pt: [410, 232] },
  ];

  let step = $state(0), energyTxt = $state('–'), running = $state(false);
  let goalCoords = $state<[number, number]>([400, 76]);
  let statusMsg = $state('Meta en (400, 76).');
  let cvFocused = $state(false);
  let fig: HTMLElement, cv: HTMLCanvasElement;
  let agent: Pt = [70, 230], goal: Pt = [400, 76], cands: Cand[] = [], elites: Cand[] = [], trail: Pt[] = [];
  let draw = () => {};

  const energy = (p: Pt) => Math.hypot(p[0] - goal[0], p[1] - goal[1]);

  function rollout(seq: Pt[]) {
    let p: Pt = [...agent];
    const path: Pt[] = [p];
    for (const a of seq) {
      p = [Math.max(12, Math.min(W - 12, p[0] + a[0])), Math.max(12, Math.min(H - 12, p[1] + a[1]))];
      path.push(p);
    }
    return path;
  }

  function plan(): Pt {
    let mu: Pt[] = Array.from({ length: HZ }, () => [0, 0]);
    let sd: Pt[] = Array.from({ length: HZ }, () => [MAXA * 0.8, MAXA * 0.8]);
    let all: Cand[] = [], best: Cand[] = [];
    for (let it = 0; it < ITERS; it++) {
      all = [];
      for (let n = 0; n < NS; n++) {
        const seq = mu.map((m, i): Pt => {
          let a: Pt = [m[0] + gauss() * sd[i][0], m[1] + gauss() * sd[i][1]];
          const L = Math.hypot(a[0], a[1]);
          if (L > MAXA) a = [(a[0] / L) * MAXA, (a[1] / L) * MAXA];
          return a;
        });
        const path = rollout(seq);
        all.push({ seq, path, e: energy(path[path.length - 1]) });
      }
      all.sort((a, b) => a.e - b.e);
      best = all.slice(0, K);
      mu = mu.map((_, i): Pt => [best.reduce((s, b) => s + b.seq[i][0], 0) / K, best.reduce((s, b) => s + b.seq[i][1], 0) / K]);
      sd = sd.map((_, i): Pt => [
        Math.sqrt(best.reduce((s, b) => s + (b.seq[i][0] - mu[i][0]) ** 2, 0) / K) + 1,
        Math.sqrt(best.reduce((s, b) => s + (b.seq[i][1] - mu[i][1]) ** 2, 0) / K) + 1,
      ]);
    }
    cands = all; elites = best;
    return best[0].seq[0];
  }

  function setGoal(pt: Pt, reason?: string) {
    goal = [Math.round(Math.max(24, Math.min(W - 24, pt[0]))), Math.round(Math.max(24, Math.min(H - 24, pt[1])))];
    goalCoords = [...goal];
    energyTxt = energy(agent).toFixed(0) + ' px';
    plan();
    draw();
    statusMsg = reason ?? `Meta movida a (${goal[0]}, ${goal[1]}). Distancia restante: ${energyTxt}.`;
  }

  function stepOnce() {
    if (energy(agent) < 8) { running = false; statusMsg = `Meta alcanzada en ${step} pasos.`; draw(); return; }
    const a = plan();
    trail.push([...agent]);
    agent = [Math.max(12, Math.min(W - 12, agent[0] + a[0])), Math.max(12, Math.min(H - 12, agent[1] + a[1]))];
    step++;
    energyTxt = energy(agent).toFixed(0) + ' px';
    if (energy(agent) < 8) { running = false; statusMsg = `Meta alcanzada en ${step} pasos.`; }
    draw();
  }

  function reset() {
    agent = [70, 230]; cands = []; elites = []; trail = []; step = 0; running = false;
    energyTxt = energy(agent).toFixed(0) + ' px';
    plan();
    draw();
    statusMsg = 'Simulación reiniciada.';
  }

  function toggle() {
    if (energy(agent) < 8) reset();
    running = !running;
    if (running) stepOnce();
  }

  function onCanvasKey(e: KeyboardEvent) {
    const delta = e.shiftKey ? 32 : 16;
    if (e.key === 'ArrowRight') { e.preventDefault(); setGoal([goal[0] + delta, goal[1]]); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); setGoal([goal[0] - delta, goal[1]]); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setGoal([goal[0], goal[1] - delta]); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setGoal([goal[0], goal[1] + delta]); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
  }

  onMount(() => {
    const ctx = setupCanvas(cv, W, H);
    const line = (path: Pt[]) => {
      ctx.beginPath();
      path.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
      ctx.stroke();
    };
    draw = () => {
      ctx.fillStyle = P.bg; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = P.line; ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 30) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      if (cvFocused) {
        ctx.strokeStyle = P.pred; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(goal[0], goal[1], 22, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.strokeStyle = P.tgt; ctx.setLineDash([4, 3]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(goal[0], goal[1], 16, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = alpha(P.tgt, 0.25);
      ctx.beginPath(); ctx.arc(goal[0], goal[1], 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = P.tgt; ctx.font = '700 11px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('imagen meta', goal[0], goal[1] < 38 ? goal[1] + 29 : goal[1] - 24);

      ctx.strokeStyle = alpha(P.muted, 0.35); ctx.lineWidth = 1; cands.forEach((c) => line(c.path));
      ctx.strokeStyle = P.pred; ctx.lineWidth = 2; elites.forEach((c) => line(c.path));
      if (trail.length) { ctx.strokeStyle = P.ctx; ctx.lineWidth = 2.5; line([...trail, agent]); }

      ctx.fillStyle = P.ctx; ctx.beginPath(); ctx.arc(agent[0], agent[1], 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = P.surface; ctx.beginPath(); ctx.arc(agent[0], agent[1], 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = P.ctx; ctx.font = '700 11px sans-serif';
      ctx.fillText('brazo', agent[0], agent[1] > H - 30 ? agent[1] - 18 : agent[1] + 23);
    };

    const onClick = (e: MouseEvent) => setGoal(pointerPos(cv, e));
    cv.addEventListener('click', onClick);
    reset();

    let timer = 0;
    const stopDemo = registerDemo(
      fig,
      (dt) => {
        if (!running) return;
        timer += dt;
        if (timer > (reduceMotion ? 0.2 : 0.45)) { timer = 0; stepOnce(); }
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
    <h3>Planificar en el espacio de representaciones</h3>
    <span class="hint">haz clic o usa flechas para mover la meta</span>
  </div>
  <div class="flex flex-wrap items-start gap-[18px]">
    <canvas
      bind:this={cv}
      tabindex="0"
      aria-label="Área interactiva de planificación CEM. Usa las flechas para mover la meta ámbar y Enter o Espacio para iniciar o pausar la planificación."
      onkeydown={onCanvasKey}
      onfocus={() => { cvFocused = true; draw(); }}
      onblur={() => { cvFocused = false; draw(); }}
      class="max-w-full cursor-pointer"
    ></canvas>
    <div class="readout min-w-0 flex-[1_1_190px]">
      <div>paso <b>{step}</b></div>
      <div>energía (distancia a la meta) <b>{energyTxt}</b></div>
      <div>meta <b>({goalCoords[0]}, {goalCoords[1]})</b></div>
      <div class="mt-2 max-w-[28ch] font-body text-[.93rem] text-ink">
        En cada paso: imagina 40 secuencias de 5 acciones, conserva las 6 mejores, afina la búsqueda alrededor de ellas y ejecuta solo la primera acción.
      </div>
      <div class="legend mt-2"><span style="--c:var(--muted)">imaginadas</span><span style="--c:var(--pred)">mejores</span><span style="--c:var(--tgt)">meta</span></div>
    </div>
  </div>
  <div class="controls">
    <button class="chip go" onclick={toggle}>
      <Icon name={running ? 'pause' : 'play'} size={14} />{running ? 'Pausar' : 'Planificar'}
    </button>
    <button class="chip" onclick={stepOnce} disabled={running}>1 paso</button>
    <button class="chip" onclick={reset}>
      <Icon name="refresh" size={14} />Reiniciar
    </button>
  </div>
  <div class="controls" role="group" aria-label="Posiciones rápidas de meta">
    {#each PRESETS as p}
      <button
        class="chip"
        aria-pressed={Math.hypot(goalCoords[0] - p.pt[0], goalCoords[1] - p.pt[1]) < 12}
        onclick={() => setGoal(p.pt, `${p.label} seleccionada.`)}
      >{p.label}</button>
    {/each}
  </div>
  <div class="sr-only" aria-live="polite">{statusMsg}</div>
  <figcaption>Una versión de juguete: aquí la «representación» es la posición y el modelo del mundo es perfecto. En V-JEPA 2-AC cada línea sería una secuencia de representaciones de video imaginadas por el predictor.</figcaption>
</figure>
