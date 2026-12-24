<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import { P, alpha } from '../lib/palette';
  import { setupCanvas, registerDemo } from '../lib/canvas';
  import Chips from '../lib/Chips.svelte';
  import Icon from '../lib/Icon.svelte';

  const NF = 6, G = 6;
  let mode = $state<'rand' | 'tube'>('rand');
  let visible = $state(0);
  let fig: HTMLElement, cv: HTMLCanvasElement;
  let masks: Set<number>[] = [];
  let draw = () => {};
  let layoutCols = 6;

  const ball = (f: number): [number, number] => [0.5 + f * 0.92, 2.6 + Math.sin(f / 1.6) * 0.5];

  function sample() {
    masks = [];
    if (mode === 'rand') {
      for (let f = 0; f < NF; f++) {
        const s = new Set<number>();
        for (let i = 0; i < G * G; i++) if (Math.random() < 0.6) s.add(i);
        masks.push(s);
      }
    } else {
      const s = new Set<number>();
      for (let y = 1; y <= 4; y++) for (let x = 0; x < G; x++) s.add(y * G + x);
      for (let i = 0; i < G * G; i++) if (Math.random() < 0.35) s.add(i);
      for (let f = 0; f < NF; f++) masks.push(s);
    }
    let count = 0;
    for (let f = 0; f < NF; f++) {
      const [bx, by] = ball(f);
      if (!masks[f].has(Math.floor(by) * G + Math.floor(bx))) count++;
    }
    visible = count;
    draw();
  }

  $effect(() => {
    mode;
    untrack(() => sample());
  });

  onMount(() => {
    let ctx: CanvasRenderingContext2D;
    let W = 648, H = 152, fw = 96, gap = 12, cs = fw / G;

    function configureLayout(width: number) {
      const cols = width < 540 ? 3 : 6;
      layoutCols = cols;
      fw = cols === 3 ? 104 : 96;
      gap = 12;
      cs = fw / G;
      const rows = NF / cols;
      W = cols * fw + (cols - 1) * gap + 12;
      H = rows * (fw + 28) + 28;
      ctx = setupCanvas(cv, W, H);
    }

    draw = () => {
      if (!ctx) return;
      ctx.fillStyle = P.surface; ctx.fillRect(0, 0, W, H);
      for (let f = 0; f < NF; f++) {
        const ox = (f % layoutCols) * (fw + gap) + 6;
        const top = 26 + Math.floor(f / layoutCols) * (fw + 28);
        ctx.fillStyle = P.sky; ctx.fillRect(ox, top, fw, fw);
        ctx.fillStyle = P.grass; ctx.fillRect(ox, top + fw * 0.75, fw, fw * 0.25);

        const [bx, by] = ball(f);
        ctx.fillStyle = P.pred;
        ctx.beginPath(); ctx.arc(ox + bx * cs, top + by * cs, 6.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = P.surface; ctx.lineWidth = 1.5; ctx.stroke();

        for (const i of masks[f] ?? []) {
          const mx = ox + (i % G) * cs, my = top + Math.floor(i / G) * cs;
          ctx.fillStyle = P.bg; ctx.fillRect(mx, my, cs, cs);
          ctx.fillStyle = alpha(P.tgt, 0.34); ctx.fillRect(mx, my, cs, cs);
          ctx.strokeStyle = alpha(P.tgt, 0.45); ctx.lineWidth = 0.75; ctx.strokeRect(mx + 0.4, my + 0.4, cs - 0.8, cs - 0.8);
        }

        ctx.strokeStyle = P.line; ctx.lineWidth = 1; ctx.strokeRect(ox + 0.5, top + 0.5, fw - 1, fw - 1);
        ctx.fillStyle = P.muted; ctx.font = '600 11px ' + P.mono; ctx.textAlign = 'center';
        ctx.fillText('t = ' + (f + 1), ox + fw / 2, top - 8);
      }
      ctx.fillStyle = P.muted; ctx.font = '11px sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(
        mode === 'tube' ? 'la misma región oculta en todos los fotogramas' : 'cada fotograma con su propia máscara',
        6,
        H - 8,
      );
    };

    configureLayout(fig.clientWidth || 640);
    sample();

    let roRaf = 0;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width ?? 640;
      const nextCols = w < 540 ? 3 : 6;
      if (nextCols !== layoutCols) {
        cancelAnimationFrame(roRaf);
        roRaf = requestAnimationFrame(() => {
          configureLayout(w);
          draw();
        });
      }
    });
    ro.observe(fig);

    const stopDemo = registerDemo(fig, undefined, () => draw());
    return () => {
      cancelAnimationFrame(roRaf);
      ro.disconnect();
      stopDemo();
    };
  });
</script>

<figure class="demo" bind:this={fig}>
  <div class="demo-head">
    <h3>¿Puede hacer trampa?</h3>
    <span class="hint">una pelota cruza 6 fotogramas</span>
  </div>
  <canvas bind:this={cv} aria-label="Seis fotogramas consecutivos de una pelota en movimiento con máscara aleatoria o en tubo" class="max-w-full"></canvas>
  <div class="flex flex-wrap items-center gap-2">
    <Chips label="Tipo de máscara" bind:value={mode} options={[
      { value: 'rand', label: 'Máscara aleatoria por fotograma' },
      { value: 'tube', label: 'Máscara en tubo (V-JEPA)' },
    ]} />
    <div class="controls">
      <button class="chip" onclick={sample}>
        <Icon name="refresh" size={14} />Otra máscara
      </button>
    </div>
  </div>
  <div class="readout mt-2">
    {#if visible === 0}
      <div>La pelota no se ve en <b>ningún</b> fotograma: la red debe inferir su trayectoria.</div>
    {:else}
      <div>La pelota se ve en <b>{visible} de 6</b> fotogramas: la red puede copiar o interpolar desde los vecinos.</div>
    {/if}
  </div>
  <div class="legend mt-2">
    <span style="--c:var(--pred)">pelota en movimiento</span>
    <span style="--c:var(--tgt)">región oculta (objetivo)</span>
  </div>
  <figcaption>Con máscaras independientes, la pelota suele quedar visible en algún fotograma vecino y la red la interpola sin comprender la dinámica. Con el tubo espacio-temporal, tiene que inferir la trayectoria completa.</figcaption>
</figure>
