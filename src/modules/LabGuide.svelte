<script lang="ts">
  import { MODULE_BY_ID, type ModuleId } from '../lib/curriculum';
  import { atlas } from '../lib/store.svelte';
  import Icon from '../lib/Icon.svelte';

  interface LabPhase {
    num: string;
    title: string;
    papers: string;
    question: string;
    detail: string;
    moduleId: ModuleId;
  }

  const PHASES: LabPhase[] = [
    {
      num: 'Fase 1',
      title: 'Mini I-JEPA en CIFAR-10',
      papers: 'I-JEPA · BYOL',
      question: '¿Qué ocurre si eliminas el EMA? (verás el colapso en vivo)',
      detail: 'Implementa un ViT-Tiny con cuatro bloques objetivo, predictor estrecho y encoder objetivo EMA sobre CIFAR-10.',
      moduleId: 'nucleo',
    },
    {
      num: 'Fase 2',
      title: 'Anti-colapso comparado',
      papers: 'BYOL · VICReg · LeJEPA',
      question: 'EMA, VICReg o SIGReg: ¿cuál ofrece mejor sonda lineal y rango efectivo?',
      detail: 'Sustituye el EMA de tu mini I-JEPA por VICReg y luego por SIGReg (combinación experimental propia sobre el esqueleto de la fase 1) y mide rango efectivo.',
      moduleId: 'colapso',
    },
    {
      num: 'Fase 3',
      title: 'Audio sobre espectrogramas',
      papers: 'A-JEPA',
      question: '¿Importa enmascarar franjas de tiempo y frecuencia frente a bloques aleatorios?',
      detail: 'Reutiliza el código de I-JEPA sobre espectrogramas de Speech Commands comparando máscara aleatoria contra máscara de franjas.',
      moduleId: 'modalidades',
    },
    {
      num: 'Fase 4',
      title: 'Video y dinámica temporal',
      papers: 'V-JEPA · MC-JEPA',
      question: '¿Capta el encoder el movimiento usando máscaras en tubo y sonda atentiva congelada?',
      detail: 'Construye tubelets espacio-temporales, aplica enmascarado en tubo con pérdida L1 y evalúa el encoder congelado con una sonda atentiva.',
      moduleId: 'modalidades',
    },
    {
      num: 'Fase 5',
      title: 'Modelo del mundo con acciones',
      papers: 'V-JEPA 2-AC · LeCun 2022 · H-JEPA',
      question: '¿Puedes planificar secuencias de acciones únicamente en el espacio de representaciones?',
      detail: 'Sobre un gridworld o entorno 2D propio, entrena un predictor (s, a) → s′ y planifica mediante CEM/MPC hacia una observación meta.',
      moduleId: 'world-models',
    },
    {
      num: 'Fase 6',
      title: 'JEPA en texto y vistas',
      papers: 'LLM-JEPA · VL-JEPA · Platonic JEPA',
      question: '¿Las buenas vistas alinean texto con imágenes mucho más rápido que las malas vistas?',
      detail: 'Entrena un JEPA de texto pequeño con buenas vistas (dos descripciones de una foto en COCO) frente a malas vistas (texto enmascarado) y mide su alineación con un encoder visual congelado.',
      moduleId: 'lenguaje',
    },
  ];
</script>

<div class="mx-auto max-w-[1320px] px-4 pt-6 pb-20 sm:px-6 lg:px-8">
  <!-- Opener: NO eyebrow above H1 -->
  <header class="border-b border-line-strong pb-6">
    <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div class="min-w-0">
        <h1 class="font-display text-[clamp(1.9rem,3.8vw,2.75rem)] leading-[1.08] font-extrabold tracking-[-.025em] text-ink">
          Del paper al código
        </h1>
        <p class="mt-2 font-mono text-[0.75rem] text-muted">
          Ruta práctica opcional · jepa-lab · 6 fases progresivas · Fases 3 a 6 independientes
        </p>
        <p class="mt-3 max-w-[66ch] text-[1.02rem] leading-[1.58] text-muted">
          Esta sección traduce los cinco módulos conceptuales del Atlas en una secuencia práctica de implementación. Las fases 1 y 2 construyen tu base; a partir de ahí, las fases 3 a 6 son independientes y puedes abordarlas en cualquier orden.
        </p>
      </div>

      <div class="flex shrink-0 flex-wrap gap-2">
        <button type="button" onclick={() => atlas.goTo({ view: 'map' })} class="chip">
          <Icon name="map" size={14} />
          <span>Volver al mapa conceptual</span>
        </button>
        <button type="button" onclick={() => atlas.goModule('nucleo')} class="chip go">
          <span>Ir al Módulo 01</span>
          <Icon name="arrow-right" size={14} />
        </button>
      </div>
    </div>
  </header>

  <!-- Desktop editorial ledger table -->
  <section class="mt-7 hidden md:block" aria-label="Tabla de fases prácticas jepa-lab">
    <div class="overflow-x-auto border border-line border-t-[3px] border-t-line-strong bg-surface">
      <table class="w-full border-collapse text-[0.92rem]">
        <thead>
          <tr class="border-b border-line bg-rail font-mono text-[0.72rem] tracking-[.06em] text-muted uppercase">
            <th class="px-4 py-3 text-left font-semibold">Fase</th>
            <th class="px-4 py-3 text-left font-semibold">Qué construyes</th>
            <th class="px-4 py-3 text-left font-semibold">Papers</th>
            <th class="px-4 py-3 text-left font-semibold">La pregunta que respondes</th>
            <th class="px-4 py-3 text-left font-semibold">Módulo del Atlas</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-line">
          {#each PHASES as phase}
            {@const mod = MODULE_BY_ID[phase.moduleId]}
            <tr class="hover:bg-rail/50">
              <td class="whitespace-nowrap px-4 py-4 align-top font-mono text-[0.82rem] font-semibold text-ctx">
                {phase.num}
              </td>
              <td class="px-4 py-4 align-top">
                <div class="font-display font-bold text-ink">{phase.title}</div>
                <p class="mt-1 max-w-[36ch] text-[0.84rem] leading-relaxed text-muted">{phase.detail}</p>
              </td>
              <td class="px-4 py-4 align-top font-mono text-[0.78rem] text-muted">
                {phase.papers}
              </td>
              <td class="max-w-[30ch] px-4 py-4 align-top text-ink">
                {phase.question}
              </td>
              <td class="whitespace-nowrap px-4 py-4 align-top">
                <button
                  type="button"
                  onclick={() => atlas.goModule(mod.id)}
                  class="chip py-1.5 text-[0.8rem]"
                >
                  <span>{mod.num} · {mod.shortTitle}</span>
                  <Icon name="arrow-right" size={13} />
                </button>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </section>

  <!-- Mobile stacked editorial cards (zero horizontal scroll overflow) -->
  <section class="mt-6 space-y-4 md:hidden" aria-label="Lista de fases prácticas jepa-lab">
    {#each PHASES as phase}
      {@const mod = MODULE_BY_ID[phase.moduleId]}
      <article class="border border-line border-t-2 border-t-line-strong bg-surface p-4">
        <h2 class="font-display text-[1.06rem] font-bold text-ink">{phase.num}: {phase.title}</h2>
        <p class="mt-1 font-mono text-[0.73rem] text-muted">{phase.papers}</p>
        <p class="mt-2.5 text-[0.92rem] font-semibold text-ink">{phase.question}</p>
        <p class="mt-1.5 text-[0.88rem] leading-relaxed text-muted">{phase.detail}</p>
        <div class="mt-3.5 border-t border-line pt-3">
          <button
            type="button"
            onclick={() => atlas.goModule(mod.id)}
            class="chip w-full justify-between text-[0.82rem]"
          >
            <span>Estudiar {mod.num} · {mod.shortTitle}</span>
            <Icon name="arrow-right" size={13} />
          </button>
        </div>
      </article>
    {/each}
  </section>

  <!-- Verification & honesty footer migrated from Map.svelte -->
  <footer class="mt-12 border-t border-line pt-5 text-[0.9rem] leading-relaxed text-muted">
    <p class="max-w-[76ch]">
      Las cifras, ecuaciones y detalles técnicos de todos los módulos están contrastados con las fuentes primarias (arXiv y, para el documento de LeCun, OpenReview) hasta noviembre de 2026. Antes de citar un número en un trabajo propio, compruébalo directamente en el paper original. Las simulaciones del Atlas son modelos didácticos interactivos diseñados para construir intuición, no reproducciones literales de los experimentos a escala completa.
    </p>
  </footer>
</div>
