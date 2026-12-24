<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import { P, alpha } from '../lib/palette';
  import { setupCanvas, pointerPos, registerDemo, reduceMotion, gauss } from '../lib/canvas';
  import Chips from '../lib/Chips.svelte';
  import Icon from '../lib/Icon.svelte';

  /*
    Juguete de "Short Hops, Long Plans" en un mapa de dos cuartos (como TwoRoom).
    Directo: CEM con horizonte de 5 bloques (1 bloque = 5 pasos) hacia la meta. El modelo es el simulador perfecto.
    Saltos cortos: grafo de datos offline (nodo cada 5 pasos; arista al siguiente nodo del mismo episodio con costo 1
    y a los 8 vecinos más cercanos con costo 2, si están a menos de 2·d1). Dijkstra da el camino y CEM solo planifica
    hasta el nodo 5 del camino (un salto corto). Si la meta está a ≤ h + m = 7 bloques, va directo.
  */
  type Pt = [number, number];
  const W = 560, H = 320, SPD = 3.5, BLK = 5, HZ = 5, NS = 60, ELI = 8, IT = 3, BUDGET = 70;
  const WALL = { x0: 258, x1: 302, d0: 30, d1: 100 };
  const START: Pt = [80, 270];
  let mode = $state<'direct' | 'hops'>('hops');
  let running = $state(false);
  let used = $state(0);
  let status = $state('listo');
  let fig: HTMLElement, cv: HTMLCanvasElement;
  let draw = () => {};
  let agent: Pt = [...START], goal: Pt = [480, 270], trail: Pt[] = [], route: Pt[] = [], way: Pt | null = null;

  const inWall = (p: Pt) => p[0] > WALL.x0 && p[0] < WALL.x1 && !(p[1] > WALL.d0 && p[1] < WALL.d1);
  /** Simulador: mueve con la acción a (|a| ≤ SPD) y no atraviesa la pared ni los bordes. */
  function sim(p: Pt, a: Pt): Pt {
    const L = Math.hypot(a[0], a[1]), s = L > SPD ? SPD / L : 1;
    const q: Pt = [Math.max(8, Math.min(W - 8, p[0] + a[0] * s)), Math.max(8, Math.min(H - 8, p[1] + a[1] * s))];
    if (!inWall(q)) return q;
    const qx: Pt = [q[0], p[1]], qy: Pt = [p[0], q[1]];
    return !inWall(qy) ? qy : !inWall(qx) ? qx : p; // se desliza por la pared
  }
  const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);

  // ---- datos offline y grafo ----
  const nodes: Pt[] = [];
  const adj: { j: number; c: number }[][] = [];
  function buildGraph() {
    const ep: number[][] = [];
    for (let e = 0; e < 55; e++) {
      let p: Pt = [20 + Math.random() * (W - 40), 20 + Math.random() * (H - 40)];
      while (inWall(p)) p = [20 + Math.random() * (W - 40), 20 + Math.random() * (H - 40)];
      let th = Math.random() * 7;
      const ids: number[] = [];
      for (let t = 0; t < 170; t++) {
        th += gauss() * 0.35;
        const q = sim(p, [Math.cos(th) * SPD, Math.sin(th) * SPD]);
        if (dist(q, p) < SPD * 0.5) th += Math.PI * (0.6 + Math.random() * 0.8);
        p = q;
        if (t % BLK === 0) { ids.push(nodes.length); nodes.push([...p]); }
      }
      ep.push(ids);
    }
    for (let i = 0; i < nodes.length; i++) adj.push([]);
    const cons: number[] = [];
    for (const ids of ep) for (let k = 0; k + 1 < ids.length; k++) {
      adj[ids[k]].push({ j: ids[k + 1], c: 1 }); adj[ids[k + 1]].push({ j: ids[k], c: 1 });
      cons.push(dist(nodes[ids[k]], nodes[ids[k + 1]]));
    }
    cons.sort((a, b) => a - b);
    const d1 = cons[Math.floor(cons.length / 2)];
    for (let i = 0; i < nodes.length; i++) {
      const near = nodes.map((p, j) => [dist(p, nodes[i]), j]).filter(([d, j]) => j !== i && d < 2 * d1).sort((a, b) => a[0] - b[0]).slice(0, 8);
      for (const [, j] of near) adj[i].push({ j, c: 2 });
    }
  }
  const nearest = (p: Pt) => { let b = 0, bd = 1e9; nodes.forEach((q, i) => { const d = dist(p, q); if (d < bd) { bd = d; b = i; } }); return b; };
  function dijkstra(s: number, t: number): number[] {
    const n = nodes.length, D = new Float64Array(n).fill(Infinity), prev = new Int32Array(n).fill(-1), done = new Uint8Array(n);
    D[s] = 0;
    for (;;) {
      let u = -1, best = Infinity;
      for (let i = 0; i < n; i++) if (!done[i] && D[i] < best) { best = D[i]; u = i; }
      if (u < 0 || u === t) break;
      done[u] = 1;
      for (const { j, c } of adj[u]) if (D[u] + c < D[j]) { D[j] = D[u] + c; prev[j] = u; }
    }
    if (!isFinite(D[t])) return [];
    const path: number[] = [];
    for (let v = t; v >= 0; v = prev[v]) path.unshift(v);
    return path;
  }

  // ---- CEM sobre bloques de acción ----
  function rollout(seq: Pt[]) { let p: Pt = [...agent]; for (const a of seq) for (let k = 0; k < BLK; k++) p = sim(p, a); return p; }
  function cem(target: Pt): Pt {
    let mu: Pt[] = Array.from({ length: HZ }, () => [0, 0]), sd: Pt[] = Array.from({ length: HZ }, () => [SPD, SPD]);
    let best: { s: Pt[]; e: number }[] = [];
    for (let it = 0; it < IT; it++) {
      const all = Array.from({ length: NS }, () => {
        const s = mu.map((m, i): Pt => [m[0] + gauss() * sd[i][0], m[1] + gauss() * sd[i][1]]);
        return { s, e: dist(rollout(s), target) };
      }).sort((a, b) => a.e - b.e);
      best = all.slice(0, ELI);
      mu = mu.map((_, i): Pt => [best.reduce((a, b) => a + b.s[i][0], 0) / ELI, best.reduce((a, b) => a + b.s[i][1], 0) / ELI]);
      sd = sd.map((_, i): Pt => [Math.sqrt(best.reduce((a, b) => a + (b.s[i][0] - mu[i][0]) ** 2, 0) / ELI) + 0.3, Math.sqrt(best.reduce((a, b) => a + (b.s[i][1] - mu[i][1]) ** 2, 0) / ELI) + 0.3]);
    }
    return best[0].s[0];
  }

  function stepOnce() {
    if (dist(agent, goal) < 14) { running = false; status = 'meta alcanzada'; return; }
    if (used >= BUDGET) { running = false; status = 'sin presupuesto: fallo'; return; }
    let target = goal;
    way = null; route = [];
    if (mode === 'hops') {
      const path = dijkstra(nearest(agent), nearest(goal));
      route = path.map((i) => nodes[i]);
      if (path.length - 1 > HZ + 2) { way = nodes[path[HZ]]; target = way; }
    }
    const a = cem(target);
    for (let k = 0; k < BLK; k++) { agent = sim(agent, a); trail.push([...agent]); }
    used++;
    status = 'en curso';
    draw();
  }
  function reset() { agent = [...START]; trail = []; route = []; way = null; used = 0; running = false; status = 'listo'; draw(); }
  $effect(() => {
    void mode;
    untrack(() => reset());
  });

  onMount(() => {
    buildGraph();
    const ctx = setupCanvas(cv, W, H);
    const line = (pts: Pt[]) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); };
    draw = () => {
      ctx.fillStyle = P.bg; ctx.fillRect(0, 0, W, H);
      // pared con puerta arriba
      ctx.fillStyle = P.ink;
      ctx.fillRect(WALL.x0, 0, WALL.x1 - WALL.x0, WALL.d0); ctx.fillRect(WALL.x0, WALL.d1, WALL.x1 - WALL.x0, H - WALL.d1);
      const doorY = (WALL.d0 + WALL.d1) / 2;
      ctx.strokeStyle = P.muted; ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(WALL.x0 - 20, doorY); ctx.lineTo(WALL.x0 - 4, doorY);
      ctx.moveTo(WALL.x0 - 8, doorY - 3); ctx.lineTo(WALL.x0 - 4, doorY); ctx.lineTo(WALL.x0 - 8, doorY + 3);
      ctx.stroke();
      ctx.fillStyle = P.muted; ctx.font = '11px sans-serif'; ctx.textAlign = 'right';
      ctx.fillText('puerta', WALL.x0 - 24, doorY + 4);
      ctx.textAlign = 'center';
      // nodos del grafo (datos offline)
      ctx.fillStyle = alpha(P.muted, 0.34);
      for (const p of nodes) { ctx.beginPath(); ctx.arc(p[0], p[1], 1.6, 0, 7); ctx.fill(); }
      if (route.length) { ctx.strokeStyle = alpha(P.pred, 0.45); ctx.lineWidth = 2; ctx.setLineDash([5, 4]); line(route); ctx.setLineDash([]); }
      // meta
      ctx.fillStyle = alpha(P.tgt, 0.25); ctx.beginPath(); ctx.arc(goal[0], goal[1], 14, 0, 7); ctx.fill();
      ctx.strokeStyle = P.tgt; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(goal[0], goal[1], 14, 0, 7); ctx.stroke();
      ctx.fillStyle = P.tgt; ctx.font = '700 11px sans-serif'; ctx.fillText('meta', goal[0], goal[1] - 20);
      if (way) { ctx.strokeStyle = P.pred; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(way[0], way[1], 9, 0, 7); ctx.stroke(); ctx.fillStyle = P.pred; ctx.fillText('próximo punto', way[0], way[1] - 14); }
      if (trail.length) { ctx.strokeStyle = P.ctx; ctx.lineWidth = 2.5; line([START, ...trail]); }
      ctx.fillStyle = P.ctx; ctx.beginPath(); ctx.arc(agent[0], agent[1], 8, 0, 7); ctx.fill();
    };
    const onClick = (e: MouseEvent) => {
      const p = pointerPos(cv, e) as Pt;
      if (inWall(p)) return;
      goal = p; reset();
    };
    cv.addEventListener('click', onClick);
    reset();
    let timer = 0;
    const stopDemo = registerDemo(fig, (dt) => {
      if (!running) return;
      timer += dt;
      if (timer > (reduceMotion ? 0.12 : 0.22)) { timer = 0; stepOnce(); }
    }, () => draw());
    return () => {
      stopDemo();
      cv.removeEventListener('click', onClick);
    };
  });
</script>

<figure class="demo" bind:this={fig}>
  <div class="demo-head"><h3>Una meta lejos, detrás de una pared</h3><span class="hint">toca el área para mover la meta</span></div>
  <canvas bind:this={cv} aria-label="Dos cuartos separados por una pared con puerta; el agente planifica hacia la meta" class="max-w-full cursor-pointer"></canvas>
  <div class="legend mt-2">
    <span style="--c:var(--muted)">estados de los datos offline (nodos del grafo)</span>
    <span style="--c:var(--pred)">camino en el grafo y próximo punto</span>
    <span style="--c:var(--ctx)">recorrido del agente</span>
  </div>
  <Chips label="Cómo planificar" bind:value={mode} options={[
    { value: 'direct', label: 'Directo (horizonte de 5 bloques)' },
    { value: 'hops', label: 'Saltos cortos sobre el grafo' },
  ]} />
  <div class="controls">
    <button class="chip go" onclick={() => { if (status !== 'en curso' && status !== 'listo') reset(); running = !running; if (running) stepOnce(); }}>
      <Icon name={running ? 'pause' : 'play'} size={14} />{running ? 'Pausar' : 'Planificar'}
    </button>
    <button class="chip" onclick={reset}>
      <Icon name="refresh" size={14} />Reiniciar
    </button>
  </div>
  <div class="readout mt-2">
    <div>bloques usados <b>{used}</b> de {BUDGET} · <b>{status}</b></div>
  </div>
  <figcaption>
    {#if mode === 'direct'}Aquí el modelo del mundo es perfecto: es el propio simulador. Aun así, con un horizonte corto, la mejor jugada es acercarse en línea recta. El agente queda pegado a la pared. Es el primer modo de fallo del paper: el objetivo es débil cuando la meta está lejos.
    {:else}El grafo sale de trayectorias ya grabadas. Dijkstra encuentra un camino por la puerta, y el planificador solo tiene que llegar al próximo punto, a 5 bloques. El modelo nunca predice lejos, así que no hay errores largos que explotar.{/if}
  </figcaption>
</figure>
