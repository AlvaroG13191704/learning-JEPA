<script lang="ts">
  import type { Snippet } from 'svelte';
  import { MODULES, MODULE_BY_ID, type DepthLayer, type ModuleId } from './curriculum';
  import { atlas } from './store.svelte';
  import Icon from './Icon.svelte';
  import MicroCheck, { type CheckOption } from './MicroCheck.svelte';

  interface Props {
    moduleId: ModuleId;
    titleBefore: string;
    titleAccent: string;
    titleAfter?: string;
    lead: string;
    checkQuestion: string;
    checkOptions: CheckOption[];
    experiment: Snippet;
    intuition: Snippet;
    summary: Snippet;
    math: Snippet;
    papers: Snippet;
    extra?: Snippet;
  }

  let {
    moduleId,
    titleBefore,
    titleAccent,
    titleAfter = '',
    lead,
    checkQuestion,
    checkOptions,
    experiment,
    intuition,
    summary,
    math,
    papers,
    extra,
  }: Props = $props();

  const meta = $derived(MODULE_BY_ID[moduleId]);
  const prevMod = $derived(meta.prevId ? MODULE_BY_ID[meta.prevId] : null);
  const nextMods = $derived(meta.nextIds.map((id) => MODULE_BY_ID[id]));
  const allCompleted = $derived(atlas.completedCount === MODULES.length);
  const remainingMods = $derived(
    MODULES.filter((m) => !atlas.completed[m.id] && m.id !== moduleId).slice(0, 3)
  );

  const DEPTH_TABS: { id: DepthLayer; label: string; short: string }[] = [
    { id: 'intuicion', label: '1. Intuición', short: 'Intuición' },
    { id: 'matematica', label: '2. Matemática', short: 'Matemática' },
    { id: 'papers', label: '3. Papers', short: 'Papers' },
  ];
</script>

<div class="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
  <div class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_328px] lg:gap-0">
    <!-- Primary editorial reading & experimentation column -->
    <article class="min-w-0 pt-6 pb-16 lg:pr-9">
      <!-- Opener: NO eyebrow above H1; H1 leads immediately -->
      <header class="pb-5">
        <div class="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div class="min-w-0">
            <h1 class="max-w-[24ch] font-display text-[clamp(1.85rem,3.6vw,2.75rem)] leading-[1.08] font-extrabold tracking-[-.025em] text-ink">
              {titleBefore}<span class="text-pred underline decoration-pred/60 decoration-[3px] underline-offset-[5px]">{titleAccent}</span>{titleAfter}
            </h1>
            <div class="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[0.74rem] text-muted">
              <span class="rounded-[2px] bg-ctx-soft px-2 py-0.5 font-semibold text-ctx">{meta.groupLabel} · Módulo {meta.num}</span>
              <span>{meta.papersSummary}</span>
              <span class="tabular-nums">Lectura ~{meta.readMin} min</span>
            </div>
          </div>

          <!-- Synchronized 3-layer depth anchor -->
          <div class="shrink-0 border border-line bg-surface p-2">
            <div class="mb-1.5 flex items-center gap-1.5 font-mono text-[0.68rem] tracking-[.08em] text-muted uppercase">
              <Icon name="layers" size={12} />
              <span>Capa de profundidad</span>
            </div>
            <div class="flex flex-wrap gap-1" role="tablist" aria-label="Capa de profundidad del módulo">
              {#each DEPTH_TABS as tab}
                {@const active = atlas.depth === tab.id}
                <button
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onclick={() => atlas.setDepth(tab.id)}
                  class="cursor-pointer rounded-[3px] border px-2.5 py-1.5 text-[0.8rem] font-semibold transition-colors
                    {active
                      ? 'border-ink bg-ink text-paper'
                      : 'border-line bg-paper text-muted hover:border-ink hover:text-ink'}"
                >
                  {tab.label}
                </button>
              {/each}
            </div>
          </div>
        </div>

        <p class="mt-4 max-w-[66ch] text-[1.06rem] leading-[1.58] text-muted">
          {lead}
        </p>
      </header>

      <!-- Broadsheet double-rule separating opener from experimental stratum -->
      <div class="rule-double pt-6">
        {#if atlas.depth === 'intuicion'}
          <div class="stratum-enter space-y-8">
            <section aria-label="Simulación interactiva">
              {@render experiment()}
            </section>

            <section class="grid gap-6 border-t border-line pt-6 md:grid-cols-[minmax(0,1.45fr)_minmax(240px,1fr)] md:items-start">
              <div class="prose-col">
                {@render intuition()}
              </div>
              <aside class="border border-line border-t-[3px] border-t-ctx bg-surface p-4" aria-label="Síntesis rápida">
                <h2 class="font-display text-[1rem] font-bold text-ink">En 30 segundos</h2>
                <div class="mt-3 text-[0.92rem] leading-[1.52] text-muted">
                  {@render summary()}
                </div>
              </aside>
            </section>

            {#if extra}
              <section class="border-t border-line pt-6">
                {@render extra()}
              </section>
            {/if}

            <!-- Progressive disclosure entrypoints to deeper strata -->
            <div class="flex flex-wrap items-center gap-3 border-t border-line pt-5">
              <button
                type="button"
                onclick={() => atlas.setDepth('matematica')}
                class="chip"
              >
                <Icon name="layers" size={14} />
                <span>Abrir capa 2: Matemática mínima y comparativa</span>
              </button>
              <button
                type="button"
                onclick={() => atlas.setDepth('papers')}
                class="chip"
              >
                <Icon name="external" size={14} />
                <span>Abrir capa 3: Papers verificados y arXiv</span>
              </button>
            </div>
          </div>

        {:else if atlas.depth === 'matematica'}
          <div class="stratum-enter space-y-8">
            <section aria-label="Matemática mínima y mecanismos">
              <h2 class="font-display text-[1.45rem] font-bold text-ink">Matemática mínima y comparativa técnica</h2>
              <p class="mt-1 max-w-[64ch] text-[0.94rem] text-muted">
                Las ecuaciones esenciales del módulo usando el mismo código visual: <span class="k-ctx">contexto</span>, <span class="k-tgt">objetivo</span> y <span class="k-pred">predicción</span>.
              </p>
              <div class="mt-4 space-y-5">
                {@render math()}
              </div>
            </section>

            <section class="border-t border-line pt-6" aria-label="Simulación de apoyo">
              {@render experiment()}
            </section>

            <div class="flex flex-wrap gap-3 border-t border-line pt-5">
              <button type="button" onclick={() => atlas.setDepth('intuicion')} class="chip">
                <Icon name="arrow-left" size={14} />
                <span>Volver a 1. Intuición</span>
              </button>
              <button type="button" onclick={() => atlas.setDepth('papers')} class="chip">
                <span>Seguir a 3. Papers y arXiv</span>
                <Icon name="arrow-right" size={14} />
              </button>
            </div>
          </div>

        {:else}
          <div class="stratum-enter space-y-8">
            <section aria-label="Fuentes primarias y arXiv">
              <h2 class="font-display text-[1.45rem] font-bold text-ink">Fuentes primarias, matices y puente práctico</h2>
              <p class="mt-1 max-w-[64ch] text-[0.94rem] text-muted">
                Cada enlace abre el paper original en una pestaña nueva sin perder tu avance.
              </p>
              <div class="mt-4 space-y-5">
                {@render papers()}
              </div>
            </section>

            <div class="flex flex-wrap gap-3 border-t border-line pt-5">
              <button type="button" onclick={() => atlas.setDepth('intuicion')} class="chip">
                <Icon name="arrow-left" size={14} />
                <span>Volver a 1. Intuición</span>
              </button>
              <button type="button" onclick={() => atlas.setDepth('matematica')} class="chip">
                <span>Ver 2. Matemática mínima</span>
              </button>
              <button type="button" onclick={() => atlas.goTo({ view: 'lab' })} class="chip">
                <Icon name="code" size={14} />
                <span>Ir a Del paper al código ({meta.labPhases})</span>
              </button>
            </div>
          </div>
        {/if}
      </div>

      <!-- Bottom editorial navigation bar with double-rule -->
      <nav aria-label="Navegación entre módulos" class="rule-double mt-10 flex flex-wrap items-center justify-between gap-3 pt-5">
        {#if prevMod}
          <button
            type="button"
            onclick={() => atlas.goModule(prevMod.id)}
            class="chip"
          >
            <Icon name="arrow-left" size={14} />
            <span>Anterior: {prevMod.num} · {prevMod.shortTitle}</span>
          </button>
        {:else}
          <button
            type="button"
            onclick={() => atlas.goTo({ view: 'map' })}
            class="chip"
          >
            <Icon name="map" size={14} />
            <span>Ver mapa conceptual completo</span>
          </button>
        {/if}

        {#if nextMods.length === 1}
          <button
            type="button"
            onclick={() => atlas.goModule(nextMods[0].id)}
            class="chip go"
          >
            <span>Siguiente: {nextMods[0].num} · {nextMods[0].shortTitle}</span>
            <Icon name="arrow-right" size={14} />
          </button>
        {:else if nextMods.length > 1}
          <button
            type="button"
            onclick={() => atlas.goTo({ view: 'map' })}
            class="chip go"
          >
            <Icon name="map" size={14} />
            <span>Elige tu rama (A, B o C)</span>
          </button>
        {:else if allCompleted}
          <button
            type="button"
            onclick={() => atlas.goTo({ view: 'lab' })}
            class="chip go"
          >
            <Icon name="code" size={14} />
            <span>Llevar JEPA al código (jepa-lab)</span>
          </button>
        {:else}
          <button
            type="button"
            onclick={() => atlas.goTo({ view: 'map' })}
            class="chip go"
          >
            <Icon name="map" size={14} />
            <span>Ver módulos pendientes ({atlas.completedCount}/5)</span>
          </button>
        {/if}
      </nav>
    </article>

    <!-- Continuous ruled broadsheet study rail (no nested cards) -->
    <aside
      class="border-t border-line bg-rail px-4 py-6 lg:border-t-0 lg:border-l lg:border-line lg:px-6 lg:py-6"
      aria-label="Panel de estudio"
    >
      <div class="space-y-6 lg:sticky lg:top-[132px]">
        <MicroCheck {moduleId} question={checkQuestion} options={checkOptions} />

        <!-- Flush hairline-separated rail section: Semantic Legend -->
        <section class="border-t border-line pt-5" aria-label="Código de color semántico">
          <h2 class="font-display text-[0.96rem] font-bold text-ink">Código visual del Atlas</h2>
          <div class="mt-2.5 grid gap-2 text-[0.84rem]">
            <div class="flex items-center gap-2.5">
              <span class="h-3 w-3 shrink-0 rounded-[2px] bg-ctx" aria-hidden="true"></span>
              <span><b class="text-ctx">Contexto</b> — lo que la red observa</span>
            </div>
            <div class="flex items-center gap-2.5">
              <span class="h-3 w-3 shrink-0 rounded-[2px] bg-tgt" aria-hidden="true"></span>
              <span><b class="text-tgt">Objetivo</b> — lo oculto o futuro</span>
            </div>
            <div class="flex items-center gap-2.5">
              <span class="h-3 w-3 shrink-0 rounded-[2px] bg-pred" aria-hidden="true"></span>
              <span><b class="text-pred">Predicción</b> — vector latente estimado</span>
            </div>
          </div>
        </section>

        <!-- Flush hairline-separated rail section: Organic Next Step (truthful progress!) -->
        <section class="border-t border-line pt-5" aria-label="Siguiente paso sugerido">
          <h2 class="font-display text-[0.96rem] font-bold text-ink">
            {#if nextMods.length > 1}
              Base completa: elige tu rama
            {:else if nextMods.length === 1}
              Siguiente paso orgánico
            {:else if allCompleted}
              Completaste los 5 módulos
            {:else}
              Módulos pendientes ({atlas.completedCount}/5)
            {/if}
          </h2>

          {#if nextMods.length > 0}
            <ul class="mt-3 divide-y divide-line border-y border-line">
              {#each nextMods as nxt}
                <li>
                  <button
                    type="button"
                    onclick={() => atlas.goModule(nxt.id)}
                    class="flex w-full cursor-pointer items-center justify-between gap-2 bg-transparent py-2.5 text-left transition-colors hover:text-ctx"
                  >
                    <div class="min-w-0">
                      <span class="block font-mono text-[0.68rem] text-ctx">{nxt.groupLabel}</span>
                      <span class="block text-[0.88rem] font-bold text-ink">{nxt.shortTitle}</span>
                    </div>
                    <Icon name="arrow-right" size={14} class="text-muted" />
                  </button>
                </li>
              {/each}
            </ul>
          {:else if allCompleted}
            <p class="mt-1.5 text-[0.84rem] leading-relaxed text-muted">
              Ya tienes el mapa completo desde I-JEPA hasta H-JEPA, VL-JEPA y la hipótesis platónica. El paso práctico opcional te espera en la guía de código.
            </p>
            <button
              type="button"
              onclick={() => atlas.goTo({ view: 'lab' })}
              class="chip mt-3 w-full justify-center"
            >
              <Icon name="code" size={14} />
              <span>Abrir Del paper al código</span>
            </button>
          {:else}
            <p class="mt-1.5 text-[0.84rem] leading-relaxed text-muted">
              Este es el último módulo temático, pero todavía te faltan bloques del recorrido:
            </p>
            <ul class="mt-2.5 divide-y divide-line border-y border-line">
              {#each remainingMods as rem}
                <li>
                  <button
                    type="button"
                    onclick={() => atlas.goModule(rem.id)}
                    class="flex w-full cursor-pointer items-center justify-between gap-2 bg-transparent py-2 text-left transition-colors hover:text-ctx"
                  >
                    <div class="min-w-0">
                      <span class="block font-mono text-[0.68rem] text-ctx">{rem.groupLabel}</span>
                      <span class="block text-[0.86rem] font-bold text-ink">{rem.shortTitle}</span>
                    </div>
                    <Icon name="arrow-right" size={14} class="text-muted" />
                  </button>
                </li>
              {/each}
            </ul>
            <button
              type="button"
              onclick={() => atlas.goTo({ view: 'map' })}
              class="chip mt-3 w-full justify-center"
            >
              <Icon name="map" size={14} />
              <span>Abrir mapa conceptual</span>
            </button>
          {/if}
        </section>

        <!-- Flush hairline-separated rail section: Off-rail trims -->
        <section class="border-t border-line pt-5" aria-label="Notas laterales y práctica">
          <h2 class="font-display text-[0.96rem] font-bold text-ink">Cajón lateral</h2>
          <p class="mt-1 text-[0.83rem] leading-relaxed text-muted">
            Variantes secundarias y puente práctico apartados del tronco para no saturar tu lectura.
          </p>
          <div class="mt-3 flex flex-wrap gap-1.5">
            <button type="button" onclick={() => atlas.openReference('mc-jepa')} class="chip bg-surface px-2.5 py-1 text-[0.78rem]">
              MC-JEPA
            </button>
            <button type="button" onclick={() => atlas.openReference('vjepa-21')} class="chip bg-surface px-2.5 py-1 text-[0.78rem]">
              V-JEPA 2.1
            </button>
            <button type="button" onclick={() => atlas.goTo({ view: 'lab' })} class="chip bg-surface px-2.5 py-1 text-[0.78rem]">
              jepa-lab
            </button>
          </div>
        </section>
      </div>
    </aside>
  </div>
</div>
