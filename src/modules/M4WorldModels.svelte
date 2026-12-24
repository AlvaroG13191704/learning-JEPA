<script lang="ts">
  import ModuleShell from '../lib/ModuleShell.svelte';
  import Chips from '../lib/Chips.svelte';
  import Icon from '../lib/Icon.svelte';
  import { atlas } from '../lib/store.svelte';
  import type { CheckOption } from '../lib/MicroCheck.svelte';
  import PlanningDemo from '../demos/PlanningDemo.svelte';
  import HjepaDemo from '../demos/HjepaDemo.svelte';
  import LecunDiagram from '../demos/LecunDiagram.svelte';

  type WorldLab = 'planning' | 'hjepa' | 'lecun';
  let lab = $state<WorldLab>('planning');

  const LABS: { value: WorldLab; label: string }[] = [
    { value: 'planning', label: '1. Planificación CEM (V-JEPA 2-AC)' },
    { value: 'hjepa', label: '2. Jerarquía (H-JEPA 2026)' },
    { value: 'lecun', label: '3. Los 6 módulos (LeCun AMI)' },
  ];

  const checkOptions: CheckOption[] = [
    {
      id: 'novideo',
      label: 'Elimina por completo la necesidad de pre-entrenar el modelo del mundo con video.',
      correct: false,
      feedback: 'H-JEPA sigue necesitando aprender dinámica del mundo; su aporte consiste en estructurar la predicción en varias escalas temporales y de abstracción.',
    },
    {
      id: 'subgoals',
      label: 'Evita acumular error en horizontes largos al dejar que niveles superiores más abstractos propongan submetas para planificadores locales.',
      correct: true,
      feedback: 'Exacto. Planificar paso a paso en horizontes largos acumula deriva y dispara el espacio de búsqueda; las submetas jerárquicas dividen el problema en escalas manejables.',
    },
    {
      id: 'tokens',
      label: 'Traduce las acciones robóticas a tokens de texto para generarlas con un LLM autorregresivo.',
      correct: false,
      feedback: 'H-JEPA planifica íntegramente en espacio latente continuo a distintos niveles, sin convertir las acciones en generación de tokens.',
    },
  ];
</script>

<ModuleShell
  moduleId="world-models"
  titleBefore="¿Cómo pasa de observar a "
  titleAccent="planificar"
  titleAfter="?"
  lead="Entender video pasivamente es el primer paso. Para actuar en el mundo real hace falta predecir qué cambia tras cada acción y dividir los horizontes largos en submetas jerárquicas."
  checkQuestion="¿Qué limitación de la planificación en un solo nivel (como V-JEPA 2-AC) resuelve H-JEPA mediante niveles jerárquicos?"
  {checkOptions}
>
  {#snippet experiment()}
    <div class="mb-3 [&_.controls]:mt-0">
      <Chips bind:value={lab} options={LABS} label="Seleccionar simulación del Módulo 04" />
    </div>

    {#if lab === 'planning'}
      <PlanningDemo />
    {:else if lab === 'hjepa'}
      <HjepaDemo />
    {:else}
      <LecunDiagram />
    {/if}
  {/snippet}

  {#snippet intuition()}
    <p>
      En 2022, Yann LeCun planteó por qué un adolescente aprende a conducir en unas 20 horas mientras la conducción autónoma requiere millones de pruebas: las personas tenemos un <b>modelo del mundo</b> aprendido observando. Su arquitectura cognitiva de seis módulos diferenciables (configurador, percepción, modelo del mundo, costo, actor y memoria de corto plazo) separa el <b>Modo 1</b> (reactivo, como un reflejo) del <b>Modo 2</b> (deliberativo, imaginando consecuencias en espacio latente antes de actuar). Allí nacieron los términos JEPA y H-JEPA.
    </p>
    <p>
      <b>V-JEPA 2</b> y <b>V-JEPA 2-AC</b> (2025) llevaron el Modo 2 a robots reales en dos etapas. Primero pre-entrenan un encoder ViT-g (~1.000 millones de parámetros) en más de un millón de horas de video de internet y un millón de imágenes, sin acciones. Después congelan el encoder y entrenan un predictor condicionado por acción (~300M parámetros) con menos de <b>62 horas</b> de video sin etiquetar del dataset Droid, sin recompensas. Dada una imagen meta, el robot busca la secuencia de acciones óptima mediante CEM y control predictivo (MPC) de forma <i>zero-shot</i> en brazos Franka reales.
    </p>
    <p>
      Un solo nivel predictivo choca pronto con horizontes largos: encadenar decenas de pasos acumula deriva y vuelve intratable el muestreo. En octubre de 2026, <b>H-JEPA</b> (Zhang, Rabbat, LeCun, Balestriero et al.) materializó de extremo a extremo la visión jerárquica de 2022: niveles superiores predicen más lejos en el tiempo con representaciones más gruesas y proponen <b>submetas latentes</b> para que los niveles inferiores planifiquen la ejecución local.
    </p>
  {/snippet}

  {#snippet summary()}
    <ol class="key-list">
      <li><span><b>Modo 1 vs. Modo 2 (LeCun 2022):</b> en lugar de aprender solo por prueba y error con refuerzo, el agente simula consecuencias latentes y minimiza una función de costo.</span></li>
      <li><span><b>Pre-entrenar + actuar (V-JEPA 2-AC):</b> &gt;1M h de video pasivo + &lt;62 h de robot bastan para planificar <i>zero-shot</i> hacia una imagen meta con CEM y MPC.</span></li>
      <li><span><b>Jerarquía real (H-JEPA, 2026):</b> predictores apilados a varias escalas temporales descomponen tareas largas en submetas abstractas alcanzables.</span></li>
    </ol>
  {/snippet}

  {#snippet extra()}
    <div class="border border-line border-t-2 border-t-pred bg-surface p-4">
      <h3 class="font-display text-[1.04rem] font-bold text-ink">Actualización 2026 · V-JEPA 2.1: representaciones densas</h3>
      <p class="mt-1 font-mono text-[0.74rem] text-muted">
        Mur-Labadia, Muckley, Bar, Assran, LeCun, Ballas &amp; Bardes · mar/jun 2026 · arXiv:2603.14482
      </p>
      <p class="mt-2 max-w-[65ch] text-[0.92rem] leading-relaxed text-muted">
        Extiende V-JEPA 2 incorporando pérdida predictiva densa (supervisando tanto tokens ocultos como visibles) y auto-supervisión en capas intermedias para afinar tareas espaciales como estimación de profundidad, seguimiento de puntos y agarre robótico.
      </p>
      <button
        type="button"
        onclick={() => atlas.openReference('vjepa-21')}
        class="chip mt-3"
      >
        <Icon name="archive" size={14} />
        <span>Abrir ficha técnica de V-JEPA 2.1</span>
      </button>
    </div>
  {/snippet}

  {#snippet math()}
    <div class="eq-block">
      <h3 class="font-display text-[1.02rem] font-bold text-ink">1. Energía con variable latente (LeCun AMI, 2022)</h3>
      <div class="eq mt-2">E(x, y, z) = D( s<sub>y</sub>, Pred(s<sub>x</sub>, z) ) &nbsp;&nbsp;·&nbsp;&nbsp; F(x, y) = mín<sub>z</sub> E(x, y, z)</div>
      <p class="eq-note">
        En un modelo basado en energía (EBM), el sistema asigna energía baja cuando <span class="k-ctx">x</span> y <span class="k-tgt">y</span> son compatibles y alta cuando no. La variable latente <code>z</code> captura lo impredecible desde <code>x</code> (por ejemplo, hacia qué lado gira un vehículo); su contenido de información debe minimizarse para que el predictor no esconda toda la respuesta dentro de <code>z</code>.
      </p>
    </div>

    <div class="eq-block">
      <h3 class="font-display text-[1.02rem] font-bold text-ink">2. Optimización CEM y control predictivo (V-JEPA 2-AC, 2025)</h3>
      <div class="eq mt-2">a*<sub>1..T</sub> = argmin<sub>a₁..a<sub>T</sub></sub> ‖ P(s<sub>0</sub>, a<sub>1</sub>..a<sub>T</sub>) − s<sub>meta</sub> ‖₁</div>
      <p class="eq-note">
        El <span class="k-pred">predictor condicionado por acción</span> (~300M parámetros, con atención causal por bloques) recibe los parches visibles, el estado del efector y cada acción (un vector de 7 números con el cambio del efector entre dos fotogramas). El método de entropía cruzada (CEM) muestrea secuencias candidatas para minimizar la distancia L1 frente a <span class="k-tgt">s<sub>meta</sub></span> sin gradientes; bajo MPC el robot ejecuta un paso, observa el estado real y replanifica.
      </p>
    </div>

    <div class="eq-block">
      <h3 class="font-display text-[1.02rem] font-bold text-ink">3. Submetas multi-escala (H-JEPA, 2026)</h3>
      <div class="eq mt-2">Nivel alto (escala ΔT): &nbsp; g<sub>t</sub> = Pred<sup>(2)</sup>(s<sup>(2)</sup><sub>t</sub>, u<sub>t</sub>)</div>
      <div class="eq">Nivel bajo (escala Δt): &nbsp; a*<sub>t..t+ΔT</sub> = argmin<sub>a</sub> ‖ Pred<sup>(1)</sup>(s<sup>(1)</sup><sub>t</sub>, a) − g<sub>t</sub> ‖</div>
      <p class="eq-note">
        Al operar sobre escalas temporales anidadas (<code>ΔT &gt; Δt</code>), el nivel superior imagina macro-transiciones abstractas y fija submetas <span class="k-tgt">g<sub>t</sub></span> que el planificador de corto alcance resuelve con menor acumulación de error.
      </p>
    </div>
  {/snippet}

  {#snippet papers()}
    <article class="border border-line border-t-2 border-t-line-strong bg-surface p-4">
      <h3 class="font-display text-[1.05rem] font-bold text-ink">
        A Path Towards Autonomous Machine Intelligence
      </h3>
      <p class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.74rem] text-muted">
        <span class="rounded-[3px] bg-ctx-soft px-1.5 py-0.5 font-semibold text-ctx">Manifiesto · 2022</span>
        <span>Yann LeCun (documento de posición, 62 págs.)</span>
        <span aria-hidden="true">·</span>
        <a href="https://openreview.net/forum?id=BZ5a1r-kVsf" target="_blank" rel="noopener" class="inline-flex items-center gap-1">
          <span>OpenReview:BZ5a1r-kVsf</span>
          <Icon name="external" size={12} />
        </a>
      </p>
      <p class="mt-2.5 text-[0.92rem] leading-relaxed text-ink">
        Argumenta cuatro posturas (resumidas después por LeCun en charlas como sus «cuatro recomendaciones»): arquitecturas de embedding conjunto frente a modelos generativos, modelos basados en energía sin necesidad de probabilidades normalizadas, métodos regularizados frente a contrastivos (que sufren la maldición de la dimensionalidad) y modelos del mundo con control predictivo frente a aprendizaje por refuerzo por prueba y error. Enumera los cuatro criterios anti-colapso: maximizar información en <code>s<sub>x</sub></code> y <code>s<sub>y</sub></code>, hacer <code>s<sub>y</sub></code> predecible desde <code>s<sub>x</sub></code> y minimizar la información de <code>z</code>.
      </p>
    </article>

    <article class="border border-line border-t-2 border-t-line-strong bg-surface p-4">
      <h3 class="font-display text-[1.05rem] font-bold text-ink">
        V-JEPA 2: Self-Supervised Video Models Enable Understanding, Prediction and Planning
      </h3>
      <p class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.74rem] text-muted">
        <span class="rounded-[3px] bg-ctx-soft px-1.5 py-0.5 font-semibold text-ctx">World Model · jun 2025</span>
        <span>Assran, Bardes et al. (Meta)</span>
        <span aria-hidden="true">·</span>
        <a href="https://arxiv.org/abs/2506.09985" target="_blank" rel="noopener" class="inline-flex items-center gap-1">
          <span>arXiv:2506.09985</span>
          <Icon name="external" size={12} />
        </a>
      </p>
      <div class="mt-2.5 space-y-2 text-[0.92rem] leading-relaxed text-ink">
        <p>
          Alcanza 77,3 % en Something-Something v2, 39,7 de recall@5 en anticipación de acciones de Epic-Kitchens-100 y 84,0 en PerceptionTest al alinearlo con un LLM de 8.000 millones de parámetros. Con V-JEPA 2-AC logra tareas de agarrar y colocar <i>zero-shot</i> en brazos Franka en dos laboratorios ajenos a Droid sin recolectar datos locales ni definir recompensas.
        </p>
        <p class="text-muted">
          <b>Limitaciones reconocidas por los autores:</b> la meta debe suministrarse como imagen, los horizontes de planificación son cortos y existe sensibilidad a la posición de la cámara.
        </p>
      </div>
    </article>

    <article class="border border-line border-t-2 border-t-pred bg-surface p-4">
      <h3 class="font-display text-[1.05rem] font-bold text-ink">
        H-JEPA: Hierarchical Joint-Embedding Predictive Architectures
      </h3>
      <p class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.74rem] text-muted">
        <span class="rounded-[3px] bg-pred-soft px-1.5 py-0.5 font-semibold text-pred">Nuevo 2026 · oct/nov 2026</span>
        <span>Zhang, Rabbat, LeCun, Balestriero et al.</span>
        <span aria-hidden="true">·</span>
        <a href="https://arxiv.org/abs/2610.06805" target="_blank" rel="noopener" class="inline-flex items-center gap-1">
          <span>arXiv:2610.06805</span>
          <Icon name="external" size={12} />
        </a>
      </p>
      <p class="mt-2.5 text-[0.92rem] leading-relaxed text-ink">
        Implementa de extremo a extremo la arquitectura jerárquica propuesta en 2022 para modelos del mundo condicionados por acciones: los niveles superiores predicen a mayor distancia temporal con representaciones más abstractas y proponen submetas latentes que orientan a los planificadores inferiores en tareas de largo horizonte.
      </p>
    </article>

    <article class="border border-line border-t-2 border-t-tgt bg-surface p-4">
      <h3 class="font-display text-[1.05rem] font-bold text-ink">
        V-JEPA 2.1: Dense Predictive Loss &amp; Intermediate-Layer Supervision
      </h3>
      <p class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.74rem] text-muted">
        <span class="rounded-[3px] bg-tgt-soft px-1.5 py-0.5 font-semibold text-tgt">Actualización 2026 · mar/jun 2026</span>
        <span>Mur-Labadia, Muckley, Bar, Assran, LeCun, Ballas &amp; Bardes</span>
        <span aria-hidden="true">·</span>
        <a href="https://arxiv.org/abs/2603.14482" target="_blank" rel="noopener" class="inline-flex items-center gap-1">
          <span>arXiv:2603.14482</span>
          <Icon name="external" size={12} />
        </a>
      </p>
      <p class="mt-2.5 text-[0.92rem] leading-relaxed text-muted">
        Refuerza las características espaciales densas de V-JEPA 2 supervisando también el contexto visible y capas intermedias del encoder.
      </p>
      <button type="button" onclick={() => atlas.openReference('vjepa-21')} class="chip mt-3">
        <Icon name="archive" size={14} />
        <span>Ver resumen de V-JEPA 2.1 en el cajón lateral</span>
      </button>
    </article>
  {/snippet}
</ModuleShell>
