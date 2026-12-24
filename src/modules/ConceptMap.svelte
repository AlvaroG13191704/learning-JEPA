<script lang="ts">
  import { MODULES, MODULE_BY_ID, type ModuleId } from '../lib/curriculum';
  import { atlas } from '../lib/store.svelte';
  import Icon from '../lib/Icon.svelte';

  const coreModules = MODULES.filter((m) => m.group === 'troncal');
  const branchModules = MODULES.filter((m) => m.group === 'rama');
  const bookmarkedMod = $derived(MODULE_BY_ID[atlas.bookmark]);
  const progressPct = $derived(Math.round((atlas.completedCount / MODULES.length) * 100));

  const FULL_QUESTIONS: Record<ModuleId, string> = {
    nucleo: '¿Por qué predecir significado en vez de píxeles?',
    colapso: '¿Qué impide que la red haga trampa?',
    modalidades: '¿Cómo cambia la máscara en cada modalidad?',
    'world-models': '¿Cómo pasa de observar a planificar?',
    lenguaje: '¿Todos los modelos ven el mismo mundo?',
  };
</script>

<div class="mx-auto max-w-[1320px] px-4 pt-6 pb-20 sm:px-6 lg:px-8">
  <!-- Broadsheet opener: NO eyebrow above H1 -->
  <header class="pb-6">
    <div class="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <div class="min-w-0">
        <h1 class="font-display text-[clamp(1.9rem,3.8vw,2.8rem)] leading-[1.08] font-extrabold tracking-[-.025em] text-ink">
          Mapa conceptual del Atlas JEPA
        </h1>
        <p class="mt-2.5 max-w-[66ch] text-[1.04rem] leading-[1.58] text-muted">
          Dos pilares troncales construyen la intuición base (predicción latente y anti-colapso). A partir del Módulo 02, las tres ramas son independientes: elige el orden que mejor responda a tu curiosidad.
        </p>
      </div>

      <!-- Progress summary & resume control -->
      <div class="w-full shrink-0 border border-line border-t-2 border-t-line-strong bg-surface p-4 lg:w-[340px]">
        <div class="flex items-center justify-between gap-2 font-mono text-[0.76rem]">
          <span class="font-semibold text-ink">{atlas.completedCount} de {MODULES.length} módulos completados</span>
          <span class="text-muted tabular-nums">{progressPct}%</span>
        </div>
        <div
          class="mt-2 h-2 w-full overflow-hidden rounded-[2px] bg-rail"
          role="progressbar"
          aria-label="Progreso de módulos completados"
          aria-valuenow={atlas.completedCount}
          aria-valuemin={0}
          aria-valuemax={MODULES.length}
        >
          <div
            class="h-full bg-ok transition-[width] duration-300"
            style="width: {progressPct}%"
          ></div>
        </div>
        <button
          type="button"
          onclick={() => atlas.goModule(bookmarkedMod.id)}
          class="chip go mt-3 w-full justify-center text-[0.82rem]"
        >
          <Icon name="bookmark" size={13} />
          <span>Continuar en {bookmarkedMod.num} · {bookmarkedMod.shortTitle}</span>
        </button>
      </div>
    </div>
  </header>

  <!-- Dependency Graph: 2 Core Pillars -> 3 Independent Branches -->
  <section class="rule-double pt-8" aria-label="Pilares troncales">
    <div class="flex flex-wrap items-baseline justify-between gap-2">
      <h2 class="font-display text-[1.35rem] font-bold text-ink">1. Pilares troncales (en secuencia)</h2>
      <span class="font-body text-[0.82rem] text-muted">Lectura recomendada al empezar · ~10 min en total</span>
    </div>

    <div class="mt-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:items-stretch">
      {#each coreModules as mod, idx}
        {@const done = atlas.completed[mod.id]}
        {@const isHere = atlas.bookmark === mod.id}
        <button
          type="button"
          onclick={() => atlas.goModule(mod.id)}
          class="group flex cursor-pointer flex-col justify-between border border-line border-t-[3px] bg-surface p-5 text-left transition-colors hover:border-ink
            {done ? 'border-t-ok' : 'border-t-ctx'}"
        >
          <div>
            <div class="flex flex-wrap items-start justify-between gap-2">
              <span class="font-display text-[1.2rem] leading-tight font-bold text-ink group-hover:text-ctx">
                {mod.num} · {mod.shortTitle}
              </span>
              {#if isHere}
                <span class="inline-flex shrink-0 items-center gap-1 rounded-[2px] bg-ctx px-2 py-0.5 font-mono text-[0.66rem] font-semibold text-ctx-ink uppercase">
                  <Icon name="bookmark" size={10} />
                  <span>Última visita</span>
                </span>
              {/if}
            </div>

            <div class="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[0.73rem] text-muted">
              <span class="font-semibold text-ctx">{mod.groupLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{mod.papersSummary}</span>
              <span aria-hidden="true">·</span>
              <span>~{mod.readMin} min</span>
            </div>

            <p class="mt-3 text-[0.95rem] font-semibold text-ink">
              {FULL_QUESTIONS[mod.id]}
            </p>
            <p class="mt-1.5 text-[0.88rem] leading-relaxed text-muted">
              {mod.subtitle}
            </p>
          </div>

          <div class="mt-4 flex items-center justify-between border-t border-line pt-3 font-body text-[0.8rem]">
            {#if done}
              <span class="inline-flex items-center gap-1 font-semibold text-ok">
                <Icon name="check" size={13} />
                <span>Completado</span>
              </span>
            {:else}
              <span class="text-muted">Pendiente</span>
            {/if}
            <span class="inline-flex items-center gap-1 font-semibold text-ctx">
              <span>Abrir módulo</span>
              <Icon name="arrow-right" size={13} />
            </span>
          </div>
        </button>

        {#if idx === 0}
          <div class="hidden items-center justify-center text-line-strong md:flex" aria-hidden="true">
            <Icon name="arrow-right" size={18} />
          </div>
        {/if}
      {/each}
    </div>
  </section>

  <!-- Architectural branching connector (desktop SVG hairline, clean rule on mobile) -->
  <div class="my-1 hidden lg:block" aria-hidden="true">
    <svg class="block h-auto w-full" viewBox="0 0 1200 44" fill="none">
      <path d="M900 0 V18 M200 18 H1000 M200 18 V44 M600 18 V44 M1000 18 V44" stroke="var(--line-strong)" stroke-width="1.5" />
      <circle cx="900" cy="18" r="3.5" fill="var(--line-strong)" />
      <circle cx="200" cy="40" r="3.5" fill="var(--pred)" />
      <circle cx="600" cy="40" r="3.5" fill="var(--pred)" />
      <circle cx="1000" cy="40" r="3.5" fill="var(--pred)" />
    </svg>
  </div>
  <div class="my-6 border-t border-dashed border-line lg:hidden" aria-hidden="true"></div>

  <!-- 3 Independent Exploration Branches -->
  <section aria-label="Ramas de exploración independientes">
    <div class="flex flex-wrap items-baseline justify-between gap-2">
      <h2 class="font-display text-[1.35rem] font-bold text-ink">2. Tres ramas independientes (en cualquier orden)</h2>
      <span class="font-body text-[0.82rem] text-muted">Se desbloquean tras dominar el Módulo 02</span>
    </div>

    <div class="mt-4 grid gap-4 md:grid-cols-3">
      {#each branchModules as mod}
        {@const done = atlas.completed[mod.id]}
        {@const isHere = atlas.bookmark === mod.id}
        <button
          type="button"
          onclick={() => atlas.goModule(mod.id)}
          class="group flex cursor-pointer flex-col justify-between border border-line border-t-[3px] bg-surface p-5 text-left transition-colors hover:border-ink
            {done ? 'border-t-ok' : 'border-t-pred'}"
        >
          <div>
            <div class="flex flex-wrap items-start justify-between gap-2">
              <span class="font-display text-[1.14rem] leading-tight font-bold text-ink group-hover:text-pred">
                {mod.num} · {mod.shortTitle}
              </span>
              {#if isHere}
                <span class="inline-flex shrink-0 items-center gap-1 rounded-[2px] bg-ctx px-2 py-0.5 font-mono text-[0.66rem] font-semibold text-ctx-ink uppercase">
                  <Icon name="bookmark" size={10} />
                  <span>Última visita</span>
                </span>
              {/if}
            </div>

            <div class="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[0.72rem] text-muted">
              <span class="font-semibold text-pred">{mod.groupLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{mod.papersSummary}</span>
              <span aria-hidden="true">·</span>
              <span>~{mod.readMin} min</span>
            </div>

            <p class="mt-3 text-[0.94rem] font-semibold text-ink">
              {FULL_QUESTIONS[mod.id]}
            </p>
            <p class="mt-1.5 text-[0.86rem] leading-relaxed text-muted">
              {mod.subtitle}
            </p>
          </div>

          <div class="mt-4 flex items-center justify-between border-t border-line pt-3 font-body text-[0.8rem]">
            {#if done}
              <span class="inline-flex items-center gap-1 font-semibold text-ok">
                <Icon name="check" size={13} />
                <span>Completado</span>
              </span>
            {:else}
              <span class="text-muted">Pendiente</span>
            {/if}
            <span class="inline-flex items-center gap-1 font-semibold text-pred">
              <span>Explorar rama</span>
              <Icon name="arrow-right" size={13} />
            </span>
          </div>
        </button>
      {/each}
    </div>
  </section>

  <!-- Optional Tracks: Code Lab & Reference Drawer -->
  <section class="rule-double mt-10 pt-6" aria-label="Rutas complementarias opcionales">
    <h2 class="font-display text-[1.25rem] font-bold text-ink">Rutas complementarias</h2>
    <p class="mt-1 max-w-[65ch] text-[0.92rem] text-muted">
      Separadas del recorrido conceptual para mantener la lectura despejada y accesible cuando quieras profundizar.
    </p>

    <div class="mt-4 grid gap-4 md:grid-cols-2">
      <div class="flex flex-col justify-between border border-line border-t-2 border-t-line-strong bg-surface p-5">
        <div>
          <h3 class="font-display text-[1.08rem] font-bold text-ink">Del paper al código (jepa-lab)</h3>
          <p class="mt-1 font-mono text-[0.73rem] text-muted">Plan práctico opcional · 6 fases en PyTorch</p>
          <p class="mt-2.5 text-[0.9rem] leading-relaxed text-muted">
            Conecta cada módulo del Atlas con un experimento implementable desde cero: desde un mini I-JEPA en CIFAR-10 y comparativas anti-colapso hasta audio, video, planificación con acciones y texto.
          </p>
        </div>
        <div class="mt-4">
          <button type="button" onclick={() => atlas.goTo({ view: 'lab' })} class="chip">
            <Icon name="code" size={14} />
            <span>Abrir ruta práctica de 6 fases</span>
          </button>
        </div>
      </div>

      <div class="flex flex-col justify-between border border-line border-t-2 border-t-tgt bg-surface p-5">
        <div>
          <h3 class="font-display text-[1.08rem] font-bold text-ink">Cajón lateral de referencias</h3>
          <p class="mt-1 font-mono text-[0.73rem] text-muted">Variantes secundarias · MC-JEPA (2023) y V-JEPA 2.1 (2026)</p>
          <p class="mt-2.5 text-[0.9rem] leading-relaxed text-muted">
            Consulta la rama ConvNeXt de flujo óptico y contenido (con su simulación interactiva) y la ficha de actualización densa V-JEPA 2.1 sin perder tu posición en el Atlas.
          </p>
        </div>
        <div class="mt-4 flex flex-wrap gap-2">
          <button type="button" onclick={() => atlas.openReference('mc-jepa')} class="chip">
            <Icon name="archive" size={14} />
            <span>MC-JEPA (2023)</span>
          </button>
          <button type="button" onclick={() => atlas.openReference('vjepa-21')} class="chip">
            <Icon name="archive" size={14} />
            <span>V-JEPA 2.1 (2026)</span>
          </button>
        </div>
      </div>
    </div>
  </section>
</div>
