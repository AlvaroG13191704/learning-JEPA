<script lang="ts">
  import ModuleShell from '../lib/ModuleShell.svelte';
  import Chips from '../lib/Chips.svelte';
  import Icon from '../lib/Icon.svelte';
  import { atlas } from '../lib/store.svelte';
  import type { CheckOption } from '../lib/MicroCheck.svelte';
  import PlanningDemo from '../demos/PlanningDemo.svelte';
  import HjepaDemo from '../demos/HjepaDemo.svelte';
  import HopsDemo from '../demos/HopsDemo.svelte';
  import CounterfactualDemo from '../demos/CounterfactualDemo.svelte';
  import LecunDiagram from '../demos/LecunDiagram.svelte';

  type WorldLab = 'planning' | 'hjepa' | 'hops' | 'counterfactual' | 'lecun';
  let lab = $state<WorldLab>('planning');

  const LABS: { value: WorldLab; label: string }[] = [
    { value: 'planning', label: '1. Planificar (V-JEPA 2-AC)' },
    { value: 'hjepa', label: '2. Jerarquía (H-JEPA 2026)' },
    { value: 'hops', label: '3. Saltos cortos (dic 2026)' },
    { value: 'counterfactual', label: '4. Contrafácticos (nov 2026)' },
    { value: 'lecun', label: '5. Los 6 módulos (LeCun)' },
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
    {:else if lab === 'hops'}
      <HopsDemo />
    {:else if lab === 'counterfactual'}
      <CounterfactualDemo />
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
    <p>
      A finales de 2026, tres trabajos empíricos mostraron además cómo mejorar la acción <b>sin reentrenar pesos</b>. En <b>Saltos cortos</b> (dic 2026), Oved y Wolf construyen un grafo de Dijkstra sobre los estados latentes offline para restringir CEM a saltos de 5 bloques, evitando la deriva que duplica errores cada 4–5 bloques y elevando PushT a 75 pasos del <b>15,3 % al 63,0 %</b> con HamJEPA. En <b>Mundos contrafácticos</b> (nov 2026), Balestriero, LeCun y Varaku demuestran que los datos puramente factuales no identifican qué habría ocurrido con otra acción, pero reutilizar el <b>residuo observado</b> resuelve transiciones cortas aditivas sin datos contrafácticos ni reentrenamiento. Ese mismo residuo sirve en <b>Atascados (Unstick)</b> (nov 2026) para romper el punto fijo en el que caen al menos el 96 % de los fallos de empuje.
    </p>
  {/snippet}

  {#snippet summary()}
    <ol class="key-list">
      <li><span><b>Modo 1 vs. Modo 2 (LeCun 2022):</b> en lugar de aprender solo por prueba y error con refuerzo, el agente simula consecuencias latentes y minimiza una función de costo.</span></li>
      <li><span><b>Pre-entrenar + actuar (V-JEPA 2-AC):</b> &gt;1M h de video pasivo + &lt;62 h de robot bastan para planificar <i>zero-shot</i> hacia una imagen meta con CEM y MPC.</span></li>
      <li><span><b>Horizontes largos (H-JEPA y Saltos cortos, 2026):</b> niveles jerárquicos aprendidos o un grafo Dijkstra sobre latentes offline (sin reentrenar) evitan que CEM explote errores lejanos (PushT 75 pasos: de 15,3 % a 63,0 %).</span></li>
      <li><span><b>Reutilizar el residuo (Contrafácticos y Unstick, nov 2026):</b> conservar la diferencia entre lo observado y lo predicho responde «¿y si hubiera actuado distinto?» sin datos contrafácticos y desatasca puntos fijos con pesos congelados.</span></li>
    </ol>
  {/snippet}

  {#snippet extra()}
    <div class="grid gap-4 md:grid-cols-2">
      <div class="flex flex-col justify-between border border-line border-t-2 border-t-pred bg-surface p-4">
        <div>
          <h3 class="font-display text-[1.04rem] font-bold text-ink">Actualización 2026 · V-JEPA 2.1: representaciones densas</h3>
          <p class="mt-1 font-mono text-[0.74rem] text-muted">
            Mur-Labadia, Muckley, Bar, Assran, LeCun, Ballas &amp; Bardes · mar/jun 2026 · arXiv:2603.14482
          </p>
          <p class="mt-2 text-[0.9rem] leading-relaxed text-muted">
            Extiende V-JEPA 2 incorporando pérdida predictiva densa (supervisando tanto tokens ocultos como visibles) y auto-supervisión en capas intermedias para afinar profundidad, seguimiento de puntos y agarre robótico.
          </p>
        </div>
        <div class="mt-3">
          <button
            type="button"
            onclick={() => atlas.openReference('vjepa-21')}
            class="chip"
          >
            <Icon name="archive" size={14} />
            <span>Abrir ficha de V-JEPA 2.1</span>
          </button>
        </div>
      </div>

      <div class="flex flex-col justify-between border border-line border-t-2 border-t-tgt bg-surface p-4">
        <div>
          <h3 class="font-display text-[1.04rem] font-bold text-ink">Diagnóstico 2026 · Atascados (Unstick): puntos fijos al planificar</h3>
          <p class="mt-1 font-mono text-[0.74rem] text-muted">
            Lee, Lee &amp; Choi (Seoul National University) · 20 nov 2026 · arXiv:2611.25415
          </p>
          <p class="mt-2 text-[0.9rem] leading-relaxed text-muted">
            En al menos el <b>96 % de los fallos</b> en PushT y PushObj la pieza no se mueve y el planificador repite el plan previo (en el 98 % el modelo cree avanzar). Memoria de residuos y reinicios aleatorios recuperan el 80–82 % de la mejora de AdaJEPA con los pesos congelados.
          </p>
        </div>
        <div class="mt-3">
          <button
            type="button"
            onclick={() => atlas.openReference('unstick')}
            class="chip"
          >
            <Icon name="archive" size={14} />
            <span>Abrir diagnóstico y demo de Unstick</span>
          </button>
        </div>
      </div>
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

    <div class="eq-block">
      <h3 class="font-display text-[1.02rem] font-bold text-ink">4. Grafo de saltos cortos sin reentrenar (Short Hops, dic 2026)</h3>
      <div class="eq mt-2">camino = Dijkstra(nodo(z<sub>t</sub>), nodo(z<sub>meta</sub>)) &nbsp;&nbsp;·&nbsp;&nbsp; objetivo CEM = camino[5] si d &gt; h + m</div>
      <p class="eq-note">
        Cada 5 pasos de las trayectorias offline forma un nodo unido al siguiente con costo 1 y a hasta 8 vecinos latentes (dentro de <code>2·d₁</code>, donde <code>d₁</code> es la distancia mediana entre bloques consecutivos) con costo 2. Con <code>h = 5</code> y <code>m = 2</code>, cuando la meta queda a más de 7 bloques CEM solo planifica hasta el quinto nodo del camino y replanifica en cada paso.
      </p>
    </div>

    <div class="eq-block">
      <h3 class="font-display text-[1.02rem] font-bold text-ink">5. Reutilización del residuo: contrafácticos y desatasco (nov 2026)</h3>
      <div class="eq mt-2">ẑ<sub>t+1</sub>(a′) = z<sub>t+1</sub> + μ(z<sub>t</sub>, a′) − μ(z<sub>t</sub>, a<sub>t</sub>)</div>
      <div class="eq">r<sub>t</sub> = z<sub>t+1</sub> − f(z<sub>t</sub>, a<sub>t</sub>)</div>
      <p class="eq-note">
        En <b>Contrafácticos</b> (<code>arXiv:2611.24778</code>), sumar la diferencia del predictor factual <code>μ</code> al estado observado <span class="k-ctx">z<sub>t+1</sub></span> conserva la perturbación oculta: es exacto si acción y perturbación son aditivas, con cota de error <code>O(h²)</code> respecto a la varianza de la perturbación en duración <code>h</code> (coincidente con su cota inferior minimax). En <b>Unstick</b> (<code>arXiv:2611.25415</code>), el mismo residuo <code>r<sub>t</sub></code> se almacena y pondera con un kernel gaussiano para corregir predicciones similares sin modificar pesos.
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

    <article class="border border-line border-t-2 border-t-pred bg-surface p-4">
      <h3 class="font-display text-[1.05rem] font-bold text-ink">
        Short Hops, Long Plans: Training-Free Long-Horizon Planning with JEPA World Models
      </h3>
      <p class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.74rem] text-muted">
        <span class="rounded-[3px] bg-pred-soft px-1.5 py-0.5 font-semibold text-pred">Nuevo 2026 · 7 dic 2026</span>
        <span>Oved &amp; Wolf (Tel Aviv University)</span>
        <span aria-hidden="true">·</span>
        <a href="https://arxiv.org/abs/2612.11606" target="_blank" rel="noopener" class="inline-flex items-center gap-1">
          <span>arXiv:2612.11606</span>
          <Icon name="external" size={12} />
        </a>
        <span aria-hidden="true">·</span>
        <a href="https://github.com/TalOved1/Short_Hops_WM" target="_blank" rel="noopener" class="inline-flex items-center gap-1">
          <span>TalOved1/Short_Hops_WM</span>
          <Icon name="external" size={12} />
        </a>
      </p>
      <div class="mt-2.5 space-y-2 text-[0.92rem] leading-relaxed text-ink">
        <p>
          Muestra dos fallos opuestos al alejar la meta: con horizonte corto el planificador apenas avanza, y con horizonte largo los errores se duplican cada 4–5 bloques y CEM los explota (con 10 bloques, el 33–42 % de los planes parecen mejores que el experto pero fallan). Construyendo un grafo Dijkstra sobre las trayectorias offline (sin reentrenar), con HamJEPA en PushT el éxito sube de <b>29,2 % a 70,0 %</b> a 50 pasos y de <b>15,3 % a 63,0 %</b> a 75 pasos (a 25 pasos queda estable: 90,8 % frente a 90,5 %; nota de rigor: el resumen reporta 92 %, 31 % y 17 % en otro conjunto de semillas). Funciona igual con LeWM (de 18,3 % a 73,7 % a 75 pasos en PushT), Sub-JEPA y TwoRoom.
        </p>
        <p class="text-muted">
          <b>Límites reconocidos:</b> depende de cobertura offline (con la mitad o un cuarto de episodios pierde entre 6 y 17 puntos), ejecuta hasta 1,67× más llamadas a CEM (+29 % de tiempo en una A100) y solo evalúa cuatro tareas simuladas sin robot real.
        </p>
      </div>
    </article>

    <article class="border border-line border-t-2 border-t-pred bg-surface p-4">
      <h3 class="font-display text-[1.05rem] font-bold text-ink">
        Counterfactual World Models: JEPAs That Reason About "What If"
      </h3>
      <p class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.74rem] text-muted">
        <span class="rounded-[3px] bg-pred-soft px-1.5 py-0.5 font-semibold text-pred">Nuevo 2026 · 18 nov 2026</span>
        <span>Balestriero, LeCun &amp; Varaku</span>
        <span aria-hidden="true">·</span>
        <a href="https://arxiv.org/abs/2611.24778" target="_blank" rel="noopener" class="inline-flex items-center gap-1">
          <span>arXiv:2611.24778</span>
          <Icon name="external" size={12} />
        </a>
        <span aria-hidden="true">·</span>
        <a href="https://github.com/galilai-group/counterfactual-WM" target="_blank" rel="noopener" class="inline-flex items-center gap-1">
          <span>galilai-group/counterfactual-WM</span>
          <Icon name="external" size={12} />
        </a>
      </p>
      <div class="mt-2.5 space-y-2 text-[0.92rem] leading-relaxed text-ink">
        <p>
          Prueba la imposibilidad de identificar contrafácticos individuales únicamente con datos factuales y demuestra que reutilizar el residuo observado eleva el <code>R²</code> contrafáctico desde píxeles (JEPAs sobre DINOv2 y MAE congelados en cuatro entornos) del <b>38–46 % al 86–96 %</b> sobre magnitudes físicas (73–94 % directamente sobre features sin etiquetas de estado; 81–95 % con DINOv3, SigLIP 2, CLIP y EVA-02; 90–94 % en el vehículo submarino BlueROV2). En planificación retrospectiva acierta entre el 35 % y el 69 % frente al 14–23 % de un planificador con simulador pero sin resultado observado.
        </p>
        <p class="text-muted">
          <b>Supuestos y casos de fallo:</b> requiere intercambiabilidad condicional, solapamiento de acciones y estado suficiente; falla ante contactos discontinuos, pliegues de la representación o perturbaciones que escalan la orden (como un motor averiado).
        </p>
      </div>
    </article>

    <article class="border border-line border-t-2 border-t-tgt bg-surface p-4">
      <h3 class="font-display text-[1.05rem] font-bold text-ink">
        Stuck in Place: Stall Diagnosis and Remedies for JEPA Planners (Unstick)
      </h3>
      <p class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.74rem] text-muted">
        <span class="rounded-[3px] bg-tgt-soft px-1.5 py-0.5 font-semibold text-tgt">Diagnóstico 2026 · 20 nov 2026</span>
        <span>Lee, Lee &amp; Choi (Seoul National University)</span>
        <span aria-hidden="true">·</span>
        <a href="https://arxiv.org/abs/2611.25415" target="_blank" rel="noopener" class="inline-flex items-center gap-1">
          <span>arXiv:2611.25415</span>
          <Icon name="external" size={12} />
        </a>
        <span aria-hidden="true">·</span>
        <a href="https://github.com/jhlee0619/unstick" target="_blank" rel="noopener" class="inline-flex items-center gap-1">
          <span>jhlee0619/unstick</span>
          <Icon name="external" size={12} />
        </a>
      </p>
      <div class="mt-2.5 space-y-2 text-[0.92rem] leading-relaxed text-ink">
        <p>
          Analiza fallos uno a uno en PushT y PushObj: en al menos el 96 % la pieza no se mueve (con CEM ocurre lo mismo en el 90–99 % de fallos) porque el planificador por gradiente parte del plan previo y el modelo considera óptimo quedarse quieto en el 98 % de los atascos. Sin modificar pesos durante el uso, en PushT la memoria de residuos sube el éxito del <b>53,3 % al 78,7 %</b> y el reinicio aleatorio al <b>76,0 %</b> (frente al 84,7 % de AdaJEPA, recuperando el 80–82 % de su ganancia en cuatro escenarios).
        </p>
        <p class="text-muted">
          <b>Límites reconocidos:</b> evalúa una familia de JEPA (AdaJEPA con ResNet y DINO-WM) sobre tres benchmarks; la memoria de residuos crece con la longitud del episodio y no prueba modelos de reconstrucción de píxeles.
        </p>
      </div>
      <button type="button" onclick={() => atlas.openReference('unstick')} class="chip mt-3">
        <Icon name="archive" size={14} />
        <span>Ver simulación de Unstick en el cajón lateral</span>
      </button>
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
