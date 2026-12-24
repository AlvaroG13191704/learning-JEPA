<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import { P, alpha } from '../lib/palette';
  import { setupCanvas, pointerPos, registerDemo, reduceMotion, gauss } from '../lib/canvas';
  import Chips from '../lib/Chips.svelte';
  import Icon from '../lib/Icon.svelte';

  type Mode = 'flat' | 'hier';
  type MazeId = 'u-trap' | 'double';
  type Pt = [number, number];
  interface Rect { x: number; y: number; w: number; h: number }
  interface Cand { seq: Pt[]; path: Pt[]; e: number }

  const W = 500, H = 300;
  const MAZES: Record<MazeId, { name: string; start: Pt; defaultGoal: Pt; obs: Rect[]; goalMinX: number }> = {
    'u-trap': {
      name: 'Muro en U',
      start: [80, 150],
      defaultGoal: [424, 150],
      goalMinX: 320,
      obs: [
        { x: 244, y: 74, w: 22, h: 152 },
        { x: 156, y: 74, w: 110, h: 18 },
        { x: 156, y: 208, w: 110, h: 18 },
      ],
    },
    double: {
      name: 'Doble barrera',
      start: [68, 238],
      defaultGoal: [434, 66],
      goalMinX: 364,
      obs: [
        { x: 174, y: 102, w: 20, h: 184 },
        { x: 312, y: 14, w: 20, h: 184 },
      ],
    },
  };

  let mode = $state<Mode>('hier');
  let maze = $state<MazeId>('u-trap');
  let running = $state(false);
  let step = $state(0);
  let rollouts = $state(0);
  let activeSub = $state(0);
  let outcome = $state<'idle' | 'running' | 'reached' | 'trapped'>('idle');
  let distTxt = $state('–');
  let cvFocused = $state(false);
  let statusMsg = $state('Planificador jerárquico H-JEPA listo sobre el muro en U.');

  let fig: HTMLElement, cv: HTMLCanvasElement;
  let agent: Pt = [80, 150];
  let goal: Pt = [424, 150];
  let subgoals = $state<Pt[]>([]);
  let trail: Pt[] = [];
  let cands: Cand[] = [];
  let elites: Cand[] = [];
  let stallCount = 0;
  let draw = () => {};

  function computeSubgoals(m: MazeId, g: Pt): Pt[] {
    if (m === 'u-trap') {
      if (g[1] <= 150) {
        return [[118, 42], [298, 42], [364, Math.max(46, Math.min(138, g[1] - 10))]];
      }
      return [[118, 258], [298, 258], [364, Math.min(254, Math.max(162, g[1] + 10))]];
    }
    return [[184, 50], [256, 246], [382, 244]];
  }

  function hitsObs(p: Pt, obs: Rect[], pad = 8): boolean {
    if (p[0] < 12 || p[0] > W - 12 || p[1] < 12 || p[1] > H - 12) return true;
    for (const r of obs) {
      if (p[0] >= r.x - pad && p[0] <= r.x + r.w + pad && p[1] >= r.y - pad && p[1] <= r.y + r.h + pad) return true;
    }
    return false;
  }

  function moveClipped(p0: Pt, delta: Pt, obs: Rect[]): Pt {
    const steps = 6;
    let cur: Pt = [...p0];
    for (let i = 1; i <= steps; i++) {
      const cand: Pt = [p0[0] + (delta[0] * i) / steps, p0[1] + (delta[1] * i) / steps];
      if (hitsObs(cand, obs)) {
        // Permite deslizamiento suave sobre un eje si el otro choca
        const sx: Pt = [cand[0], cur[1]];
        const sy: Pt = [cur[0], cand[1]];
        if (!hitsObs(sx, obs)) { cur = sx; continue; }
        if (!hitsObs(sy, obs)) { cur = sy; continue; }
        break;
      }
      cur = cand;
    }
    return cur;
  }

  function rolloutSeq(startPt: Pt, seq: Pt[], obs: Rect[]): Pt[] {
    let p: Pt = [...startPt];
    const path: Pt[] = [p];
    for (const a of seq) {
      p = moveClipped(p, a, obs);
      path.push(p);
    }
    return path;
  }

  function planNext(target: Pt, countRollouts: boolean): Pt {
    const obs = MAZES[maze].obs;
    const isHier = mode === 'hier';
    const HZ = isHier ? 3 : 4;
    const NS = isHier ? 16 : 36;
    const K = isHier ? 4 : 6;
    const ITERS = isHier ? 2 : 3;
    const MAXA = 20;

    let mu: Pt[] = Array.from({ length: HZ }, () => [0, 0]);
    let sd: Pt[] = Array.from({ length: HZ }, () => [MAXA * 0.85, MAXA * 0.85]);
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
        const path = rolloutSeq(agent, seq, obs);
        const end = path[path.length - 1];
        const e = Math.hypot(end[0] - target[0], end[1] - target[1]);
        all.push({ seq, path, e });
      }
      if (countRollouts) rollouts += NS;
      all.sort((a, b) => a.e - b.e);
      best = all.slice(0, K);
      mu = mu.map((_, i): Pt => [best.reduce((s, b) => s + b.seq[i][0], 0) / K, best.reduce((s, b) => s + b.seq[i][1], 0) / K]);
      sd = sd.map((_, i): Pt => [
        Math.sqrt(best.reduce((s, b) => s + (b.seq[i][0] - mu[i][0]) ** 2, 0) / K) + 1.2,
        Math.sqrt(best.reduce((s, b) => s + (b.seq[i][1] - mu[i][1]) ** 2, 0) / K) + 1.2,
      ]);
    }
    cands = all;
    elites = best;
    return best[0].seq[0];
  }

  function currentTarget(): Pt {
    if (mode === 'flat') return goal;
    return activeSub < subgoals.length ? subgoals[activeSub] : goal;
  }

  function resetScene(keepGoal = false) {
    const cfg = MAZES[maze];
    agent = [...cfg.start];
    if (!keepGoal) goal = [...cfg.defaultGoal];
    subgoals = computeSubgoals(maze, goal);
    activeSub = 0;
    trail = [];
    step = 0;
    stallCount = 0;
    running = false;
    outcome = 'idle';
    // Nivel 2 evalúa pocas trayectorias gruesas al proponer sub-objetivos
    rollouts = mode === 'hier' ? 12 : 0;
    distTxt = Math.hypot(agent[0] - goal[0], agent[1] - goal[1]).toFixed(0) + ' px';
    planNext(currentTarget(), false);
    draw();
  }

  function stepOnce() {
    if (outcome === 'reached' || outcome === 'trapped') { running = false; return; }
    const obs = MAZES[maze].obs;
    const tgt = currentTarget();
    const act = planNext(tgt, true);
    const nextPt = moveClipped(agent, act, obs);
    const moved = Math.hypot(nextPt[0] - agent[0], nextPt[1] - agent[1]);

    trail.push([...agent]);
    agent = nextPt;
    step++;
    distTxt = Math.hypot(agent[0] - goal[0], agent[1] - goal[1]).toFixed(0) + ' px';

    if (mode === 'hier' && activeSub < subgoals.length && Math.hypot(agent[0] - subgoals[activeSub][0], agent[1] - subgoals[activeSub][1]) < 22) {
      activeSub++;
    }

    if (Math.hypot(agent[0] - goal[0], agent[1] - goal[1]) < 16) {
      outcome = 'reached';
      running = false;
      statusMsg = `Meta alcanzada en ${step} pasos con ${rollouts} rollouts.`;
    } else {
      if (moved < 3.5) stallCount++;
      else stallCount = 0;
      if (stallCount >= 5 || step >= 42) {
        outcome = 'trapped';
        running = false;
        statusMsg = `Planificador atrapado en un mínimo local tras ${step} pasos y ${rollouts} rollouts.`;
      } else {
        outcome = 'running';
      }
    }
    draw();
  }

  function togglePlay() {
    if (outcome === 'reached' || outcome === 'trapped') resetScene(true);
    running = !running;
    if (running) stepOnce();
  }

  function moveGoal(pt: Pt) {
    const cfg = MAZES[maze];
    const gx = Math.max(cfg.goalMinX, Math.min(W - 28, Math.round(pt[0])));
    const gy = Math.max(42, Math.min(H - 42, Math.round(pt[1])));
    if (hitsObs([gx, gy], cfg.obs, 12)) return;
    goal = [gx, gy];
    resetScene(true);
    statusMsg = `Meta reposicionada en (${gx}, ${gy}).`;
  }

  function onCanvasKey(e: KeyboardEvent) {
    if (e.key === 'ArrowUp') { e.preventDefault(); moveGoal([goal[0], goal[1] - 24]); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); moveGoal([goal[0], goal[1] + 24]); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      maze = maze === 'u-trap' ? 'double' : 'u-trap';
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      togglePlay();
    }
  }

  let prevMaze: MazeId = 'u-trap';
  $effect(() => {
    mode;
    const z = maze;
    untrack(() => {
      const mazeChanged = z !== prevMaze;
      prevMaze = z;
      resetScene(!mazeChanged);
    });
  });

  const levelLabel = $derived(
    mode === 'flat'
      ? 'Nivel 1 único (horizonte corto directo a meta)'
      : outcome === 'reached'
        ? 'Nivel 2 completado · Nivel 1 alcanzó la meta'
        : `Nivel 2 (3 sub-objetivos) y Nivel 1 hacia ${activeSub < subgoals.length ? 'g' + (activeSub + 1) : 'meta'}`,
  );

  const outcomeLabel = $derived(
    outcome === 'reached'
      ? 'meta alcanzada'
      : outcome === 'trapped'
        ? 'atrapado en mínimo local'
        : outcome === 'running'
          ? 'planificando'
          : 'listo',
  );

  onMount(() => {
    const ctx = setupCanvas(cv, W, H);
    const drawPath = (path: Pt[]) => {
      ctx.beginPath();
      path.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
      ctx.stroke();
    };

    draw = () => {
      const cfg = MAZES[maze];
      ctx.fillStyle = P.bg; ctx.fillRect(0, 0, W, H);

      // Retícula sutil
      ctx.strokeStyle = P.line; ctx.lineWidth = 1;
      for (let x = 30; x < W; x += 30) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 30; y < H; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      // Obstáculos
      for (const r of cfg.obs) {
        ctx.fillStyle = P.surface;
        ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.fillStyle = alpha(P.ink, 0.22);
        ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.strokeStyle = P.ink; ctx.lineWidth = 1.6;
        ctx.strokeRect(r.x + 0.8, r.y + 0.8, r.w - 1.6, r.h - 1.6);
      }

      // Ruta de alto nivel y sub-objetivos violeta (solo H-JEPA)
      if (mode === 'hier') {
        const chain: Pt[] = [cfg.start, ...subgoals, goal];
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = alpha(P.pred, 0.55); ctx.lineWidth = 1.8;
        drawPath(chain);
        ctx.restore();

        subgoals.forEach((sg, i) => {
          const done = i < activeSub;
          const active = i === activeSub && outcome !== 'reached';
          ctx.fillStyle = done ? alpha(P.ok, 0.22) : alpha(P.pred, active ? 0.34 : 0.16);
          ctx.strokeStyle = done ? P.ok : P.pred;
          ctx.lineWidth = active ? 2.4 : 1.6;
          ctx.beginPath(); ctx.arc(sg[0], sg[1], active ? 12 : 9.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = done ? P.ok : P.pred;
          ctx.font = '700 10px ' + P.mono; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('g' + (i + 1), sg[0], sg[1]);
        });
      }

      // Meta final en ámbar
      ctx.strokeStyle = P.tgt; ctx.setLineDash([4, 3]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(goal[0], goal[1], 15, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = alpha(P.tgt, 0.25);
      ctx.beginPath(); ctx.arc(goal[0], goal[1], 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = P.tgt; ctx.font = '700 11px ' + P.mono; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      ctx.fillText('meta', goal[0], goal[1] < 44 ? goal[1] + 28 : goal[1] - 20);

      // Rollouts candidatos y élites del nivel inferior
      ctx.strokeStyle = alpha(P.muted, 0.34); ctx.lineWidth = 1;
      cands.forEach((c) => drawPath(c.path));
      ctx.strokeStyle = P.pred; ctx.lineWidth = 1.9;
      elites.forEach((c) => drawPath(c.path));

      // Trayectoria ejecutada por el agente
      if (trail.length) {
        ctx.strokeStyle = P.ctx; ctx.lineWidth = 2.6;
        drawPath([...trail, agent]);
      }

      // Agente
      ctx.fillStyle = P.ctx; ctx.beginPath(); ctx.arc(agent[0], agent[1], 8.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = P.surface; ctx.beginPath(); ctx.arc(agent[0], agent[1], 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = P.ctx; ctx.font = '700 10px ' + P.mono; ctx.textAlign = 'center';
      ctx.fillText('inicio', cfg.start[0], cfg.start[1] + 22);

      // Etiqueta de estado sobre obstáculo si quedó atrapado
      if (outcome === 'trapped') {
        ctx.fillStyle = alpha(P.surface, 0.92);
        ctx.fillRect(108, 12, 284, 24);
        ctx.strokeStyle = P.bad; ctx.lineWidth = 1.5;
        ctx.strokeRect(108, 12, 284, 24);
        ctx.fillStyle = P.bad; ctx.font = '700 11px ' + P.mono; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('Atrapado: el horizonte corto no rodea el muro', 250, 24);
      }

      if (cvFocused) {
        ctx.strokeStyle = P.pred; ctx.lineWidth = 2;
        ctx.strokeRect(1.5, 1.5, W - 3, H - 3);
      }
    };

    const onClick = (e: MouseEvent) => moveGoal(pointerPos(cv, e));
    cv.addEventListener('click', onClick);
    resetScene(false);

    let timer = 0;
    const stopDemo = registerDemo(
      fig,
      (dt) => {
        if (!running) return;
        timer += dt;
        if (timer > (reduceMotion ? 0.14 : 0.28)) {
          timer = 0;
          stepOnce();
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
    <h3>Planificación jerárquica (H-JEPA)</h3>
    <span class="hint">compara horizonte plano frente a sub-objetivos · clic o flechas para ajustar</span>
  </div>
  <div class="flex flex-wrap items-start gap-[18px]">
    <canvas
      bind:this={cv}
      tabindex="0"
      aria-label="Laberinto interactivo de planificación jerárquica. Usa flecha arriba o abajo para mover la meta, izquierda o derecha para cambiar el laberinto y Espacio para ejecutar o pausar."
      onkeydown={onCanvasKey}
      onfocus={() => { cvFocused = true; draw(); }}
      onblur={() => { cvFocused = false; draw(); }}
      class="max-w-full cursor-pointer"
    ></canvas>
    <div class="readout min-w-0 flex-[1_1_195px]">
      <div>nivel activo: <b>{levelLabel}</b></div>
      <div>sub-objetivos: <b>{mode === 'hier' ? `${Math.min(activeSub, subgoals.length)} / ${subgoals.length} completados` : '0 (directo a meta)'}</b></div>
      <div>rollouts evaluados: <b>{rollouts}</b> (paso {step})</div>
      <div>distancia residual: <b>{distTxt}</b></div>
      <div>
        estado:
        <b style:color={outcome === 'reached' ? 'var(--ok)' : outcome === 'trapped' ? 'var(--bad)' : 'var(--ink)'}>
          {outcomeLabel}
        </b>
      </div>
      <div class="legend mt-2">
        <span style="--c:var(--ctx)">agente</span>
        <span style="--c:var(--pred)">sub-objetivos / élites</span>
        <span style="--c:var(--tgt)">meta final</span>
      </div>
    </div>
  </div>
  <div class="flex flex-wrap items-center gap-x-4 gap-y-1">
    <Chips label="Planificador" bind:value={mode} options={[
      { value: 'flat', label: 'Plano (1 nivel)' },
      { value: 'hier', label: 'Jerárquico (H-JEPA)' },
    ]} />
    <Chips label="Laberinto" bind:value={maze} options={[
      { value: 'u-trap', label: 'Muro en U' },
      { value: 'double', label: 'Doble barrera' },
    ]} />
  </div>
  <div class="controls">
    <button class="chip go" onclick={togglePlay}>
      <Icon name={running ? 'pause' : 'play'} size={14} />{running ? 'Pausar' : 'Planificar'}
    </button>
    <button class="chip" onclick={stepOnce} disabled={running}>1 paso</button>
    <button class="chip" onclick={() => resetScene(true)}>
      <Icon name="refresh" size={14} />Reiniciar
    </button>
  </div>
  <div class="sr-only" aria-live="polite">{statusMsg}</div>
  <figcaption>
    Ilustración de H-JEPA (arXiv:2610.06805). Un planificador plano de horizonte corto queda atrapado dentro del muro en U porque la distancia directa disminuye al acercarse a la pared.
    Al dividir el problema en dos escalas temporales, el nivel superior propone sub-objetivos latentes (g1, g2, g3) alrededor del obstáculo y el nivel inferior los encadena con menos rollouts.
  </figcaption>
</figure>
