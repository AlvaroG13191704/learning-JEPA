<script lang="ts">
  import { MODULES, MODULE_BY_ID, type ModuleId } from '../lib/curriculum';
  import { atlas, type RefTab } from '../lib/store.svelte';
  import Chips from '../lib/Chips.svelte';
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

  type Piece = 'A' | 'B' | 'C' | 'D';
  interface ConvergencePiece {
    k: Piece;
    name: string;
    chipLabel: string;
    q: string;
    why: string;
  }

  const PIECES: ConvergencePiece[] = [
    {
      k: 'A',
      name: 'No colapsar',
      chipLabel: 'A. No colapsar',
      q: '¿Cómo evito que la red dé el mismo vector para todo?',
      why: 'Si solo pides predecir la representación de otra vista, la salida más fácil es una constante. Toda la familia necesita un freno: un maestro lento (EMA), reglas explícitas de dispersión (VICReg) o una geometría óptima de la nube (SIGReg).',
    },
    {
      k: 'B',
      name: 'Qué guardar',
      chipLabel: 'B. Qué guardar',
      q: '¿Qué información debe conservar la representación y qué debe ignorar?',
      why: 'Predecir píxeles obliga a gastar capacidad en detalles impredecibles. Predecir en espacio latente obliga a decidir qué importa: semántica de objetos, movimiento, estructura acústica o aquello que la acción controla.',
    },
    {
      k: 'C',
      name: 'Varios futuros',
      chipLabel: 'C. Varios futuros',
      q: '¿Qué ocurre cuando lo oculto admite más de una respuesta válida?',
      why: 'Una sola predicción con pérdida L2 apunta al promedio. LeCun propuso una variable latente z para lo que el contexto no permite deducir; S-JEPA y los modelos contrafácticos retoman esa pieza en 2026.',
    },
    {
      k: 'D',
      name: 'De predecir a actuar',
      chipLabel: 'D. De predecir a actuar',
      q: '¿Cómo uso la predicción latente para elegir acciones a largo plazo?',
      why: 'Un modelo del mundo vale por lo que permite planificar. Al pasar de un paso a decenas de pasos surgen fallos nuevos: el planificador explota errores del predictor, se atasca en puntos fijos o pierde precisión lejos.',
    },
  ];

  type RowTarget = { kind: 'module'; moduleId: ModuleId; tag: string } | { kind: 'ref'; tab: RefTab; tag: string };
  interface ConvergenceRow {
    name: string;
    year: string;
    target: RowTarget;
    m: Partial<Record<Piece, 1 | 2>>;
  }

  const CONVERGENCE_ROWS: ConvergenceRow[] = [
    { name: 'BYOL y VICReg', year: '2020–21', target: { kind: 'module', moduleId: 'colapso', tag: 'M02' }, m: { A: 2 } },
    { name: 'LeCun: el plano', year: '2022', target: { kind: 'module', moduleId: 'world-models', tag: 'M04' }, m: { A: 1, B: 2, C: 2, D: 2 } },
    { name: 'I-JEPA', year: '2023', target: { kind: 'module', moduleId: 'nucleo', tag: 'M01' }, m: { A: 2, B: 2 } },
    { name: 'MC-JEPA', year: '2023', target: { kind: 'ref', tab: 'mc-jepa', tag: 'Cajón' }, m: { A: 1, B: 2 } },
    { name: 'A-JEPA', year: '2023', target: { kind: 'module', moduleId: 'modalidades', tag: 'M03' }, m: { B: 2 } },
    { name: 'V-JEPA', year: '2024', target: { kind: 'module', moduleId: 'modalidades', tag: 'M03' }, m: { A: 1, B: 2 } },
    { name: 'V-JEPA 2', year: '2025', target: { kind: 'module', moduleId: 'world-models', tag: 'M04' }, m: { B: 1, D: 2 } },
    { name: 'LLM-JEPA', year: '2025', target: { kind: 'module', moduleId: 'lenguaje', tag: 'M05' }, m: { B: 2 } },
    { name: 'LeJEPA', year: '2025', target: { kind: 'module', moduleId: 'colapso', tag: 'M02' }, m: { A: 2 } },
    { name: 'Hipótesis platónica', year: '2026', target: { kind: 'module', moduleId: 'lenguaje', tag: 'M05' }, m: { B: 2 } },
    { name: 'Contrafácticos', year: '2026', target: { kind: 'module', moduleId: 'world-models', tag: 'M04' }, m: { C: 2, D: 2 } },
    { name: 'S-JEPA', year: '2026', target: { kind: 'module', moduleId: 'colapso', tag: 'M02' }, m: { A: 1, C: 2 } },
    { name: 'Atascados (Unstick)', year: '2026', target: { kind: 'ref', tab: 'unstick', tag: 'Cajón' }, m: { D: 2 } },
    { name: 'Saltos cortos', year: '2026', target: { kind: 'module', moduleId: 'world-models', tag: 'M04' }, m: { D: 2 } },
    { name: 'Radar nov–dic (+10)', year: '2026', target: { kind: 'ref', tab: 'radar', tag: 'Cajón' }, m: { B: 1, C: 1, D: 2 } },
  ];

  let selectedPiece = $state<Piece>('D');
  const activePiece = $derived(PIECES.find((p) => p.k === selectedPiece)!);

  function openRowTarget(target: RowTarget) {
    if (target.kind === 'module') {
      atlas.goModule(target.moduleId);
    } else {
      atlas.openReference(target.tab);
    }
  }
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

  <!-- Convergence synthesis migrated from Convergencia.svelte -->
  <section class="rule-double mt-10 pt-7" aria-label="El problema al que todos convergen">
    <div class="flex flex-wrap items-baseline justify-between gap-2">
      <h2 class="font-display text-[1.35rem] font-bold text-ink">El problema al que todos convergen</h2>
      <span class="font-body text-[0.82rem] text-muted">Síntesis transversal · 2020–2026</span>
    </div>
    <p class="mt-1.5 max-w-[68ch] text-[0.95rem] leading-relaxed text-muted">
      Todos los papers persiguen la meta que LeCun dibujó en 2022: <b class="text-ink">un modelo del mundo que prediga en abstracto lo que importa para decidir qué hacer</b>. Selecciona una de las cuatro piezas para resaltar qué trabajos la abordan.
    </p>

    <div class="mt-4 [&_.controls]:mt-0">
      <Chips
        bind:value={selectedPiece}
        options={PIECES.map((p) => ({ value: p.k, label: p.chipLabel }))}
        label="Seleccionar problema compartido de la familia JEPA"
      />
    </div>

    <div class="mt-4 border border-line border-t-2 border-t-pred bg-surface px-4 py-3.5">
      <div class="font-display text-[1.02rem] font-bold text-ink">{activePiece.q}</div>
      <p class="mt-1 max-w-[74ch] text-[0.9rem] leading-relaxed text-muted">{activePiece.why}</p>
    </div>

    <div class="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,1fr)] lg:items-start">
      <div class="min-w-0">
        <div class="overflow-x-auto border border-line border-t-2 border-t-line-strong bg-surface">
          <table class="w-full min-w-[460px] border-collapse text-[0.88rem]">
            <thead>
              <tr class="border-b border-line bg-rail font-mono text-[0.72rem] tracking-[.06em] text-muted uppercase">
                <th class="px-3 py-2.5 text-left font-semibold">Paper / bloque</th>
                <th class="px-2.5 py-2.5 text-left font-semibold">Año</th>
                <th class="px-2.5 py-2.5 text-left font-semibold">Destino</th>
                {#each PIECES as p}
                  <th
                    class="px-2.5 py-2.5 text-center font-semibold {selectedPiece === p.k ? 'text-pred' : ''}"
                    title={p.name}
                  >
                    {p.k}
                  </th>
                {/each}
              </tr>
            </thead>
            <tbody class="divide-y divide-line">
              {#each CONVERGENCE_ROWS as row}
                {@const matches = Boolean(row.m[selectedPiece])}
                <tr class="transition-opacity {matches ? 'hover:bg-rail/60' : 'opacity-40 hover:opacity-75'}">
                  <td class="px-3 py-2">
                    <button
                      type="button"
                      onclick={() => openRowTarget(row.target)}
                      class="cursor-pointer border-0 bg-transparent p-0 text-left font-semibold text-ctx underline decoration-ctx/50 underline-offset-2 hover:text-pred hover:decoration-pred"
                    >
                      {row.name}
                    </button>
                  </td>
                  <td class="whitespace-nowrap px-2.5 py-2 font-mono text-[0.76rem] text-muted">{row.year}</td>
                  <td class="whitespace-nowrap px-2.5 py-2">
                    <button
                      type="button"
                      onclick={() => openRowTarget(row.target)}
                      class="cursor-pointer rounded-[2px] border border-line bg-paper px-1.5 py-0.5 font-mono text-[0.68rem] font-semibold text-muted hover:border-ink hover:text-ink"
                    >
                      {row.target.tag}
                    </button>
                  </td>
                  {#each PIECES as p}
                    {@const lvl = row.m[p.k]}
                    <td class="px-2.5 py-2 text-center">
                      {#if lvl === 2}
                        <span
                          class="inline-block h-2.5 w-2.5 rounded-full align-middle {selectedPiece === p.k ? 'bg-pred' : 'bg-ink/75'}"
                          title="Tema central"
                        ></span>
                        <span class="sr-only">Tema central</span>
                      {:else if lvl === 1}
                        <span
                          class="inline-block h-2.5 w-2.5 rounded-full border-2 bg-transparent align-middle {selectedPiece === p.k ? 'border-pred' : 'border-muted'}"
                          title="Lo toca de lado"
                        ></span>
                        <span class="sr-only">Lo toca de lado</span>
                      {/if}
                    </td>
                  {/each}
                </tr>
              {/each}
            </tbody>
          </table>
        </div>

        <div class="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[0.8rem] text-muted">
          <span class="inline-flex items-center gap-1.5">
            <span class="inline-block h-2.5 w-2.5 rounded-full bg-pred" aria-hidden="true"></span>
            <span>Tema central del paper</span>
          </span>
          <span class="inline-flex items-center gap-1.5">
            <span class="inline-block h-2.5 w-2.5 rounded-full border-2 border-pred bg-transparent" aria-hidden="true"></span>
            <span>Lo aborda de manera secundaria</span>
          </span>
        </div>
      </div>

      <aside class="space-y-4">
        <div class="border border-line border-t-2 border-t-ctx bg-surface p-4">
          <h3 class="font-display text-[1.02rem] font-bold text-ink">La frontera se desplazó</h3>
          <p class="mt-2 text-[0.88rem] leading-relaxed text-muted">
            Entre 2020 y 2025 el foco fue <b class="text-ink">A y B</b>: aprender representaciones ricas sin colapso (con LeJEPA la pieza A ya cuenta con fundamento teórico). En 2026 el peso pasa a <b class="text-ink">C y D</b>: incertidumbre y toma de decisiones. Todos los trabajos recientes llegan a la misma grieta: <b class="text-ink">predecir bien a un paso no basta para planificar bien a muchos pasos</b>.
          </p>
        </div>

        <div class="border border-line border-t-2 border-t-line-strong bg-surface p-4">
          <h3 class="font-display text-[1.02rem] font-bold text-ink">Tres vías para cerrar la grieta</h3>
          <ol class="key-list mt-3 text-[0.87rem] leading-relaxed text-muted">
            <li><span><b class="text-ink">Corregir en uso sin reentrenar:</b> reutilizar el residuo observado (Contrafácticos, memoria de Unstick) o romper puntos fijos con reinicios aleatorios.</span></li>
            <li><span><b class="text-ink">Planificar por niveles:</b> un nivel fija el rumbo grueso y otro ejecuta pasos cortos (H-JEPA, Saltos cortos, Mid-JEPA).</span></li>
            <li><span><b class="text-ink">Incluir la tarea y la incertidumbre:</b> orientar la representación hacia lo controlable (CALI, JudgeJEPA) o admitir múltiples futuros (S-JEPA).</span></li>
          </ol>
        </div>
      </aside>
    </div>
  </section>

  <!-- Optional Tracks: Foundations, Code Lab & Reference Drawer -->
  <section class="rule-double mt-10 pt-6" aria-label="Rutas complementarias opcionales">
    <h2 class="font-display text-[1.25rem] font-bold text-ink">Rutas complementarias</h2>
    <p class="mt-1 max-w-[65ch] text-[0.92rem] text-muted">
      Separadas del recorrido conceptual para mantener la lectura despejada y accesible cuando quieras profundizar.
    </p>

    <div class="mt-4 grid gap-4 md:grid-cols-3">
      <div class="flex flex-col justify-between border border-line border-t-2 border-t-ctx bg-surface p-5">
        <div>
          <h3 class="font-display text-[1.08rem] font-bold text-ink">Caja de Fundamentos</h3>
          <p class="mt-1 flex flex-wrap items-center gap-x-2 text-[0.78rem] text-muted">
            <span class="font-mono font-semibold text-ctx">F1–F8</span>
            <span aria-hidden="true">·</span>
            <span>8 simulaciones interactivas</span>
          </p>
          <p class="mt-2.5 text-[0.9rem] leading-relaxed text-muted">
            Repasa de forma visual las ocho ideas que los papers dan por sabidas: normas L1/L2, gradiente y EMA, gaussiana isotrópica, entropía y KL, CEM, atención ViT, familias SSL y rango efectivo.
          </p>
        </div>
        <div class="mt-4">
          <button type="button" onclick={() => atlas.goTo({ view: 'foundations' })} class="chip">
            <Icon name="layers" size={14} />
            <span>Abrir Caja de Fundamentos</span>
          </button>
        </div>
      </div>

      <div class="flex flex-col justify-between border border-line border-t-2 border-t-line-strong bg-surface p-5">
        <div>
          <h3 class="font-display text-[1.08rem] font-bold text-ink">Del paper al código e investigación</h3>
          <p class="mt-1 flex flex-wrap items-center gap-x-2 text-[0.78rem] text-muted">
            <span class="font-mono font-semibold text-ink">jepa-lab</span>
            <span aria-hidden="true">·</span>
            <span>6 fases y 7 proyectos propios</span>
          </p>
          <p class="mt-2.5 text-[0.9rem] leading-relaxed text-muted">
            Traduce los módulos a una secuencia implementable en PyTorch y explora siete proyectos acotados por equipo (portátil, GPU gratuita o GPU propia) con preguntas abiertas reales.
          </p>
        </div>
        <div class="mt-4">
          <button type="button" onclick={() => atlas.goTo({ view: 'lab' })} class="chip">
            <Icon name="code" size={14} />
            <span>Abrir práctica e investigación</span>
          </button>
        </div>
      </div>

      <div class="flex flex-col justify-between border border-line border-t-2 border-t-tgt bg-surface p-5">
        <div>
          <h3 class="font-display text-[1.08rem] font-bold text-ink">Cajón lateral y radar 2026</h3>
          <p class="mt-1 font-mono text-[0.73rem] text-muted">MC-JEPA · V-JEPA 2.1 · Unstick · Radar 2026</p>
          <p class="mt-2.5 text-[0.9rem] leading-relaxed text-muted">
            Consulta variantes y diagnósticos secundarios —flujo óptico ConvNeXt, pérdida densa, atascos al planificar y diez lecturas recientes— sin perder tu lugar en el Atlas.
          </p>
        </div>
        <div class="mt-4 flex flex-wrap gap-2">
          <button type="button" onclick={() => atlas.openReference('mc-jepa')} class="chip px-2.5 py-1.5 text-[0.78rem]">
            <span>MC-JEPA</span>
          </button>
          <button type="button" onclick={() => atlas.openReference('vjepa-21')} class="chip px-2.5 py-1.5 text-[0.78rem]">
            <span>V-JEPA 2.1</span>
          </button>
          <button type="button" onclick={() => atlas.openReference('unstick')} class="chip px-2.5 py-1.5 text-[0.78rem]">
            <span>Unstick</span>
          </button>
          <button type="button" onclick={() => atlas.openReference('radar')} class="chip px-2.5 py-1.5 text-[0.78rem]">
            <Icon name="archive" size={13} />
            <span>Radar 2026</span>
          </button>
        </div>
      </div>
    </div>
  </section>
</div>
