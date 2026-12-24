<script lang="ts">
  import { MODULE_BY_ID, type ModuleId } from '../lib/curriculum';
  import { atlas } from '../lib/store.svelte';
  import Chips from '../lib/Chips.svelte';
  import Icon from '../lib/Icon.svelte';

  type LabTab = 'phases' | 'investigate';
  type HardwareTier = 'cpu' | 'colab' | 'gpu';
  type HardwareFilter = 'all' | HardwareTier;

  interface LabPhase {
    num: string;
    title: string;
    papers: string;
    question: string;
    detail: string;
    moduleId: ModuleId;
  }

  interface ResearchProject {
    title: string;
    tier: HardwareTier;
    question: string;
    how: string;
    measure: string;
    target: { kind: 'module'; moduleId: ModuleId } | { kind: 'foundations'; note: string };
  }

  const TABS: { value: LabTab; label: string }[] = [
    { value: 'phases', label: 'Ruta práctica en 6 fases (jepa-lab)' },
    { value: 'investigate', label: 'Investiga por tu cuenta (7 proyectos)' },
  ];

  const TIER_LABEL: Record<HardwareTier, string> = {
    cpu: 'Portátil (CPU)',
    colab: 'GPU gratuita (Colab / Kaggle)',
    gpu: 'GPU propia (12–24 GB)',
  };

  const TIER_CODE: Record<HardwareTier, string> = {
    cpu: 'CPU',
    colab: 'Colab',
    gpu: 'GPU 12–24 GB',
  };

  const TIER_FILTERS: { value: HardwareFilter; label: string }[] = [
    { value: 'all', label: 'Todos (7)' },
    { value: 'cpu', label: 'Portátil (CPU)' },
    { value: 'colab', label: 'GPU gratuita (Colab)' },
    { value: 'gpu', label: 'GPU propia' },
  ];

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

  const PROJECTS: ResearchProject[] = [
    {
      title: 'Provoca el colapso y míralo',
      tier: 'colab',
      question: '¿Cuánto tarda en colapsar un mini I-JEPA si quitas el EMA, el stop-grad o el predictor?',
      how: 'ViT-Tiny sobre CIFAR-10 a 32 px con parches de 4 (64 tokens). Entrena la versión correcta y tres versiones rotas.',
      measure: 'Rango efectivo de los embeddings en cada época, precisión de una sonda lineal y de kNN.',
      target: { kind: 'foundations', note: 'Fundamentos · F8 Colapso' },
    },
    {
      title: 'EMA contra SIGReg en pequeño',
      tier: 'colab',
      question: '¿El regularizador de LeJEPA sigue funcionando con lotes pequeños y pocos datos?',
      how: 'Mismo mini I-JEPA, cambiando solo el mecanismo anti-colapso. Barre el tamaño de lote (64, 128, 256).',
      measure: 'Sonda lineal, rango efectivo y estabilidad entre al menos 3 semillas.',
      target: { kind: 'module', moduleId: 'colapso' },
    },
    {
      title: 'Un modelo del mundo en un gridworld',
      tier: 'cpu',
      question: '¿Puedes planificar solo con representaciones, sin reconstruir la pantalla?',
      how: 'Un entorno 2D propio. Encoder pequeño, predictor (z, a) → z′ y planificación con CEM hacia una imagen meta.',
      measure: 'Error de predicción a 1, 5 y 10 pasos, y porcentaje de metas alcanzadas.',
      target: { kind: 'module', moduleId: 'world-models' },
    },
    {
      title: 'Contrafácticos en tu propio simulador',
      tier: 'cpu',
      question: '¿A partir de qué duración o con qué contactos deja de valer la regla del residuo?',
      how: 'Un simulador 2D (una bola con viento oculto). Extrae una vez las features de un encoder congelado, guárdalas en disco y entrena solo el predictor.',
      measure: 'R² contrafáctico frente al horizonte h, con y sin colisiones contra paredes.',
      target: { kind: 'module', moduleId: 'world-models' },
    },
    {
      title: 'Sondea un V-JEPA 2 congelado',
      tier: 'gpu',
      question: '¿Qué física intuitiva (velocidad, dirección, permanencia de objetos) se puede leer linealmente de sus features?',
      how: 'Extrae features de clips cortos propios con el checkpoint más pequeño disponible y entrena únicamente sondas lineales encima.',
      measure: 'Precisión de cada sonda frente a una línea base de features aleatorias o de un encoder de imágenes.',
      target: { kind: 'module', moduleId: 'world-models' },
    },
    {
      title: 'Buenas contra malas vistas en texto',
      tier: 'colab',
      question: '¿Un JEPA de texto pequeño se alinea más con un encoder de imágenes si entrena con dos pies de foto de la misma imagen?',
      how: 'Pies de foto de COCO. Versión A: dos descripciones de la misma imagen. Versión B: dos versiones enmascaradas de una misma descripción.',
      measure: 'Alineación por vecinos mutuos (mutual kNN) con DINOv2 congelado a igual número de muestras.',
      target: { kind: 'module', moduleId: 'lenguaje' },
    },
    {
      title: 'Diseña el enmascarado de otra modalidad',
      tier: 'gpu',
      question: '¿Qué máscara funciona mejor en series temporales (ECG, sensores, señales)?',
      how: 'Compara máscaras aleatorias, bloques contiguos y bloques multi-escala en un conjunto de datos público de ECG.',
      measure: 'Sonda lineal sobre una tarea de clasificación del conjunto de datos y rango efectivo.',
      target: { kind: 'module', moduleId: 'modalidades' },
    },
  ];

  const PUBLIC_REPOS: { name: string; label: string; url: string }[] = [
    { name: 'I-JEPA', label: 'facebookresearch/ijepa', url: 'https://github.com/facebookresearch/ijepa' },
    { name: 'V-JEPA', label: 'facebookresearch/jepa', url: 'https://github.com/facebookresearch/jepa' },
    { name: 'V-JEPA 2', label: 'facebookresearch/vjepa2', url: 'https://github.com/facebookresearch/vjepa2' },
    { name: 'EB-JEPA', label: 'facebookresearch/eb_jepa', url: 'https://github.com/facebookresearch/eb_jepa' },
    { name: 'LeJEPA', label: 'galilai-group/lejepa', url: 'https://github.com/galilai-group/lejepa' },
    { name: 'Counterfactual WM', label: 'galilai-group/counterfactual-WM', url: 'https://github.com/galilai-group/counterfactual-WM' },
  ];

  let activeTab = $state<LabTab>('phases');
  let tierFilter = $state<HardwareFilter>('all');
  const shownProjects = $derived(
    PROJECTS.filter((p) => tierFilter === 'all' || p.tier === tierFilter)
  );
</script>

<div class="mx-auto max-w-[1320px] px-4 pt-6 pb-20 sm:px-6 lg:px-8">
  <!-- Opener: NO eyebrow above H1 -->
  <header class="pb-6">
    <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div class="min-w-0">
        <h1 class="font-display text-[clamp(1.9rem,3.8vw,2.75rem)] leading-[1.08] font-extrabold tracking-[-.025em] text-ink">
          Del paper al código e investigación
        </h1>
        <div class="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.82rem] text-muted">
          <span class="rounded-[2px] bg-ctx-soft px-2 py-0.5 font-mono text-[0.74rem] font-semibold text-ctx">jepa-lab</span>
          <span>6 fases progresivas en PyTorch</span>
          <span aria-hidden="true">·</span>
          <span>7 proyectos acotados por equipo</span>
        </div>
        <p class="mt-3 max-w-[66ch] text-[1.02rem] leading-[1.58] text-muted">
          Traduce los cinco módulos conceptuales del Atlas en experimentos reproducibles: sigue la ruta guiada en seis fases o elige una pregunta abierta acotada a tu portátil, una GPU gratuita o tu propia tarjeta.
        </p>
      </div>

      <div class="flex shrink-0 flex-wrap gap-2">
        <button type="button" onclick={() => atlas.goTo({ view: 'foundations' })} class="chip">
          <Icon name="layers" size={14} />
          <span>Caja de Fundamentos</span>
        </button>
        <button type="button" onclick={() => atlas.goTo({ view: 'map' })} class="chip">
          <Icon name="map" size={14} />
          <span>Mapa conceptual</span>
        </button>
      </div>
    </div>
  </header>

  <!-- Broadsheet double-rule separating opener from practical workspace -->
  <div class="rule-double pt-6">
    <div class="[&_.controls]:mt-0">
      <Chips
        bind:value={activeTab}
        options={TABS}
        label="Cambiar entre ruta práctica en 6 fases e investigación propia"
      />
    </div>

    {#if activeTab === 'phases'}
      <div class="stratum-enter">
        <!-- Desktop editorial ledger table -->
        <section class="mt-6 hidden md:block" aria-label="Tabla de fases prácticas jepa-lab">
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
      </div>

    {:else}
      <div class="stratum-enter mt-6 space-y-8">
        <!-- Frozen-encoder tip callout -->
        <section
          class="border border-line border-t-[3px] border-t-pred bg-surface p-5"
          aria-label="Consejo clave sobre encoders congelados"
        >
          <h2 class="font-display text-[1.15rem] font-bold text-ink">
            No hace falta un clúster: usa encoders congelados y escala pequeña
          </h2>
          <p class="mt-2 max-w-[74ch] text-[0.94rem] leading-relaxed text-muted">
            Casi todas las preguntas centrales de JEPA se reproducen a escala de juguete: el colapso aparece en CIFAR-10, la planificación en un gridworld y la regla contrafáctica en un simulador de una bola. El atajo que emplean los propios papers (como <i>Counterfactual World Models</i> sobre DINOv2 y MAE) consiste en <b class="text-ink">trabajar con encoders congelados</b>: extraes las features una sola vez, las guardas en disco y entrenas únicamente el predictor en un portátil.
          </p>
        </section>

        <!-- Hardware tier filter + 7 projects -->
        <section aria-label="Proyectos de investigación por equipo disponible">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <h2 class="font-display text-[1.28rem] font-bold text-ink">
              Elige un primer proyecto según tu equipo
            </h2>
            <span class="text-[0.82rem] text-muted">El cómputo es orientativo; conviene empezar en pequeño</span>
          </div>

          <div class="mt-3 [&_.controls]:mt-0">
            <Chips
              bind:value={tierFilter}
              options={TIER_FILTERS}
              label="Filtrar proyectos por equipo disponible"
            />
          </div>

          <div class="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {#each shownProjects as project}
              <article class="flex flex-col justify-between border border-line border-t-2 border-t-line-strong bg-surface p-4">
                <div>
                  <div class="flex flex-wrap items-start justify-between gap-2">
                    <h3 class="font-display text-[1.04rem] leading-snug font-bold text-ink">
                      {project.title}
                    </h3>
                    <span
                      class="shrink-0 rounded-[2px] bg-ctx-soft px-2 py-0.5 font-mono text-[0.68rem] font-semibold text-ctx"
                      title={TIER_LABEL[project.tier]}
                    >
                      {TIER_CODE[project.tier]}
                    </span>
                  </div>
                  <p class="mt-2.5 text-[0.9rem] leading-relaxed text-ink">
                    <b>Pregunta:</b> {project.question}
                  </p>
                  <p class="mt-2 text-[0.86rem] leading-relaxed text-muted">
                    <b class="text-ink">Cómo:</b> {project.how}
                  </p>
                  <p class="mt-2 text-[0.86rem] leading-relaxed text-muted">
                    <b class="text-ink">Mide:</b> {project.measure}
                  </p>
                </div>

                <div class="mt-4 border-t border-line pt-3">
                  {#if project.target.kind === 'foundations'}
                    <button
                      type="button"
                      onclick={() => atlas.goTo({ view: 'foundations' })}
                      class="chip w-full justify-between py-1.5 text-[0.8rem]"
                    >
                      <span>Repasar {project.target.note}</span>
                      <Icon name="arrow-right" size={13} />
                    </button>
                  {:else}
                    {@const mod = MODULE_BY_ID[project.target.moduleId]}
                    <button
                      type="button"
                      onclick={() => atlas.goModule(mod.id)}
                      class="chip w-full justify-between py-1.5 text-[0.8rem]"
                    >
                      <span>Repasar {mod.num} · {mod.shortTitle}</span>
                      <Icon name="arrow-right" size={13} />
                    </button>
                  {/if}
                </div>
              </article>
            {/each}
          </div>
        </section>

        <!-- Open questions + 5-step research method -->
        <section class="grid gap-6 border-t border-line pt-6 lg:grid-cols-2">
          <div class="border border-line border-t-2 border-t-ctx bg-surface p-5">
            <h2 class="font-display text-[1.15rem] font-bold text-ink">Preguntas abiertas que salen de esta guía</h2>
            <ul class="mt-3 space-y-2.5 text-[0.9rem] leading-relaxed text-muted">
              <li><b class="text-ink">¿Dónde se rompe la regla del residuo?</b> Medir el horizonte crítico de la cota <code>O(h²)</code> en entornos con contactos o fricción es barato y concreto.</li>
              <li><b class="text-ink">¿Qué es una «buena vista» fuera de imagen y texto?</b> En audio, sensores o video, qué pares reflejan observaciones independientes del mismo estado del mundo.</li>
              <li><b class="text-ink">¿Cuánto aguanta SIGReg en pequeño?</b> Evaluar su estabilidad con pocos datos y lotes reducidos frente a EMA y VICReg.</li>
              <li><b class="text-ink">¿Cómo crecen los errores al planificar lejos?</b> Medir la deriva a <i>k</i> pasos y comparar grafos de saltos cortos frente a memoria de residuos.</li>
              <li><b class="text-ink">¿Qué física captan los encoders congelados?</b> Sondas lineales sobre V-JEPA 2 para velocidad, oclusión o causalidad.</li>
            </ul>
          </div>

          <div class="border border-line border-t-2 border-t-line-strong bg-surface p-5">
            <h2 class="font-display text-[1.15rem] font-bold text-ink">Método mínimo en cinco pasos</h2>
            <ol class="key-list mt-3 text-[0.9rem] leading-relaxed text-muted">
              <li><span><b class="text-ink">Reproduce algo pequeño antes de cambiar nada:</b> una línea base funcional es tu referencia obligatoria.</span></li>
              <li><span><b class="text-ink">Cambia una sola variable y corre al menos 3 semillas:</b> si la ganancia es menor que el ruido entre semillas, no hay resultado.</span></li>
              <li><span><b class="text-ink">Mide más que la pérdida:</b> en JEPA la pérdida cae incluso al colapsar; vigila sonda lineal, kNN y rango efectivo (o error a <i>k</i> pasos al planificar).</span></li>
              <li><span><b class="text-ink">Registra configuración, semilla y commit:</b> usa precisión mixta (<code>bf16</code>/<code>fp16</code>) y guarda checkpoints frecuentes en sesiones gratuitas.</span></li>
              <li><span><b class="text-ink">Escribe una nota breve por experimento:</b> hipótesis, resultado y sorpresa. Para seguir la frontera, consulta <a href="https://arxiv.org/search/?query=JEPA&searchtype=all&order=-announced_date_first" target="_blank" rel="noopener" class="inline-flex items-center gap-1"><span>arXiv (JEPA por fecha)</span><Icon name="external" size={12} /></a>.</span></li>
            </ol>
          </div>
        </section>

        <!-- Verified public reference repositories -->
        <section class="border border-line border-t-2 border-t-line-strong bg-surface p-5" aria-label="Repositorios públicos de referencia">
          <h2 class="font-display text-[1.08rem] font-bold text-ink">Código público de referencia para empezar</h2>
          <p class="mt-1 text-[0.88rem] text-muted">
            Implementaciones oficiales y ejemplos didácticos verificados (en CIFAR-10 a 32 px con parches de 4, un ViT-Tiny procesa solo 64 tokens por imagen):
          </p>
          <div class="mt-3 flex flex-wrap gap-2">
            {#each PUBLIC_REPOS as repo}
              <a
                href={repo.url}
                target="_blank"
                rel="noopener"
                class="chip py-1.5 text-[0.8rem] no-underline"
              >
                <span class="font-semibold text-ink">{repo.name}</span>
                <span class="font-mono text-[0.72rem] text-muted">{repo.label}</span>
                <Icon name="external" size={12} />
              </a>
            {/each}
          </div>
        </section>
      </div>
    {/if}
  </div>

  <!-- Verification & honesty footer -->
  <footer class="mt-12 border-t border-line pt-5 text-[0.9rem] leading-relaxed text-muted">
    <p class="max-w-[76ch]">
      Las cifras, ecuaciones y detalles técnicos de todos los módulos están contrastados con las fuentes primarias (arXiv y, para el documento de LeCun, OpenReview) hasta diciembre de 2026. Antes de citar un número en un trabajo propio, compruébalo directamente en el paper original. Las simulaciones del Atlas son modelos didácticos interactivos diseñados para construir intuición, no reproducciones literales de los experimentos a escala completa.
    </p>
  </footer>
</div>
