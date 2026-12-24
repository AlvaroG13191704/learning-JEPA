<script lang="ts">
  import { atlas } from './store.svelte';
  import Icon from './Icon.svelte';
  import McDemo from '../demos/McDemo.svelte';

  function onKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape' && atlas.drawer === 'reference') {
      atlas.closeDrawer();
    }
  }
</script>

<svelte:window onkeydown={onKeydown} />

{#if atlas.drawer === 'reference'}
  <div
    class="fixed inset-0 z-50 flex justify-end bg-masthead/60"
    role="presentation"
    onclick={(e) => { if (e.target === e.currentTarget) atlas.closeDrawer(); }}
  >
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Notas laterales y variantes secundarias"
      class="flex h-full w-full max-w-[540px] flex-col border-l border-line-strong bg-paper text-ink shadow-2xl"
    >
      <div class="flex items-center justify-between gap-3 border-b border-line bg-surface px-5 py-4">
        <div class="flex items-center gap-2">
          <Icon name="archive" size={16} class="text-pred" />
          <h2 class="font-display text-[1.15rem] font-bold text-ink">Cajón lateral de referencias</h2>
        </div>
        <button
          type="button"
          onclick={() => atlas.closeDrawer()}
          aria-label="Cerrar cajón lateral"
          class="inline-flex cursor-pointer items-center gap-1 rounded-[3px] border border-line bg-paper px-2.5 py-1.5 text-[0.8rem] font-semibold text-ink hover:border-ink"
        >
          <Icon name="close" size={14} />
          <span>Cerrar</span>
        </button>
      </div>

      <div class="flex gap-1 border-b border-line bg-rail px-5 py-2.5" role="tablist" aria-label="Secciones del cajón">
        <button
          type="button"
          role="tab"
          aria-selected={atlas.refTab === 'mc-jepa'}
          onclick={() => (atlas.refTab = 'mc-jepa')}
          class="cursor-pointer rounded-[3px] border px-3 py-1.5 text-[0.8rem] font-semibold transition-colors
            {atlas.refTab === 'mc-jepa' ? 'border-ink bg-ink text-paper' : 'border-line bg-surface text-muted hover:text-ink'}"
        >
          MC-JEPA (2023)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={atlas.refTab === 'vjepa-21'}
          onclick={() => (atlas.refTab = 'vjepa-21')}
          class="cursor-pointer rounded-[3px] border px-3 py-1.5 text-[0.8rem] font-semibold transition-colors
            {atlas.refTab === 'vjepa-21' ? 'border-ink bg-ink text-paper' : 'border-line bg-surface text-muted hover:text-ink'}"
        >
          V-JEPA 2.1 (2026)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={atlas.refTab === 'jepa-lab'}
          onclick={() => (atlas.refTab = 'jepa-lab')}
          class="cursor-pointer rounded-[3px] border px-3 py-1.5 text-[0.8rem] font-semibold transition-colors
            {atlas.refTab === 'jepa-lab' ? 'border-ink bg-ink text-paper' : 'border-line bg-surface text-muted hover:text-ink'}"
        >
          jepa-lab
        </button>
      </div>

      <div class="flex-1 overflow-y-auto px-5 py-5">
        {#if atlas.refTab === 'mc-jepa'}
          <div class="space-y-4">
            <h3 class="font-display text-[1.25rem] font-bold">MC-JEPA: movimiento y contenido en paralelo</h3>
            <p class="font-mono text-[0.74rem] text-muted">
              Bardes, Ponce & LeCun · jul 2023 ·
              <a href="https://arxiv.org/abs/2307.12698" target="_blank" rel="noopener">arXiv:2307.12698</a>
            </p>
            <p class="text-[0.94rem] leading-relaxed text-ink">
              <b>Por qué está en el cajón lateral y no como capítulo troncal:</b> MC-JEPA demostró que una sola red ConvNeXt-T podía aprender flujo óptico piramidal en video y contenido semántico en imágenes (con VICReg) al mismo tiempo. Sin embargo, la línea principal de video de Meta avanzó luego por Vision Transformers con tubos 3D en <b>V-JEPA</b> y <b>V-JEPA 2</b>.
            </p>
            <McDemo />
            <p class="text-[0.9rem] leading-relaxed text-muted">
              <b>Aporte clave a recordar:</b> el movimiento delata los bordes de los objetos (los píxeles que se mueven juntos suelen pertenecer al mismo cuerpo) y el contenido resuelve zonas sin textura donde el flujo óptico se pierde.
            </p>
          </div>

        {:else if atlas.refTab === 'vjepa-21'}
          <div class="space-y-4">
            <h3 class="font-display text-[1.25rem] font-bold">V-JEPA 2.1: características densas para visión y robótica</h3>
            <p class="font-mono text-[0.74rem] text-muted">
              Mur-Labadia, Muckley, Bar, Assran, LeCun, Ballas & Bardes · mar/jun 2026 ·
              <a href="https://arxiv.org/abs/2603.14482" target="_blank" rel="noopener">arXiv:2603.14482</a>
            </p>
            <p class="text-[0.94rem] leading-relaxed text-ink">
              Una evolución directa sobre V-JEPA 2 enfocada en tareas densas pixel-a-pixel (estimación de profundidad, seguimiento de puntos, segmentación y agarre robótico fino), donde el V-JEPA original tendía a perder precisión espacial.
            </p>
            <div class="border border-line border-t-2 border-t-ctx bg-surface p-4 text-[0.9rem]">
              <h4 class="font-display font-bold text-ink">Tres cambios técnicos clave</h4>
              <ul class="mt-2.5 space-y-2 text-muted">
                <li><b>Pérdida predictiva densa:</b> supervisa tanto los tokens ocultos como el contexto visible para afilar las representaciones locales.</li>
                <li><b>Auto-supervisión profunda:</b> aplica la pérdida en capas intermedias del encoder, no solo en la salida final.</li>
                <li><b>Tokenizadores multimodales imagen/video:</b> unifica entrenamiento denso en imágenes estáticas y clips temporales.</li>
              </ul>
            </div>
            <button
              type="button"
              onclick={() => { atlas.closeDrawer(); atlas.goModule('world-models'); }}
              class="chip"
            >
              <span>Ver Módulo 04: World Models y V-JEPA 2</span>
              <Icon name="arrow-right" size={14} />
            </button>
          </div>

        {:else}
          <div class="space-y-4">
            <h3 class="font-display text-[1.25rem] font-bold">Del paper al código (jepa-lab)</h3>
            <p class="text-[0.94rem] leading-relaxed text-ink">
              Si además de entender los conceptos quieres implementar JEPA paso a paso en PyTorch, el proyecto incluye una ruta práctica de 6 fases separada de la lectura conceptual para que puedas entrar cuando prefieras programar.
            </p>
            <div class="border border-line bg-surface p-4 text-[0.88rem] space-y-2">
              <div><b>Fase 1:</b> Mini I-JEPA en CIFAR-10 (ViT-Tiny, EMA, multi-bloque).</div>
              <div><b>Fase 2:</b> Anti-colapso comparado: EMA vs. VICReg vs. SIGReg.</div>
              <div><b>Fase 3–4:</b> Audio (A-JEPA) y Video (V-JEPA / tubos 3D).</div>
              <div><b>Fase 5:</b> Modelo del mundo con acciones (V-JEPA 2-AC).</div>
              <div><b>Fase 6:</b> Texto y buenas vs. malas vistas (LLM-JEPA / Platonic).</div>
            </div>
            <button
              type="button"
              onclick={() => { atlas.closeDrawer(); atlas.goTo({ view: 'lab' }); }}
              class="chip go"
            >
              <Icon name="code" size={14} />
              <span>Abrir vista completa de Del paper al código</span>
            </button>
          </div>
        {/if}
      </div>
    </div>
  </div>
{/if}
