<script lang="ts">
  import ModuleShell from '../lib/ModuleShell.svelte';
  import Chips from '../lib/Chips.svelte';
  import Icon from '../lib/Icon.svelte';
  import type { CheckOption } from '../lib/MicroCheck.svelte';
  import PlatonicDemo from '../demos/PlatonicDemo.svelte';
  import VljepaDemo from '../demos/VljepaDemo.svelte';
  import LlmJepaDemo from '../demos/LlmJepaDemo.svelte';

  type LangLab = 'platonic' | 'vljepa' | 'llmjepa';
  let lab = $state<LangLab>('platonic');

  const LABS: { value: LangLab; label: string }[] = [
    { value: 'platonic', label: '1. Alineación platónica' },
    { value: 'vljepa', label: '2. Decodificación selectiva (VL-JEPA 2026)' },
    { value: 'llmjepa', label: '3. Vistas duales en texto (LLM-JEPA)' },
  ];

  const checkOptions: CheckOption[] = [
    {
      id: 'good-views',
      label: 'Porque las buenas vistas son dos observaciones independientes de la misma escena, mientras que predecir el siguiente token solo enlaza prefijo y continuación dentro de un mismo texto.',
      correct: true,
      feedback: 'Correcto. Dos observaciones independientes de un mismo estado del mundo promedian los detalles superficiales y extraen la estructura compartida con ~42× menos muestras.',
    },
    {
      id: 'no-reg',
      label: 'Porque la predicción del siguiente token carece por completo de cualquier término anti-colapso.',
      correct: false,
      feedback: 'En la reinterpretación del paper, el objetivo autorregresivo sí cuenta con un término anti-colapso implícito (la log-partición del softmax); su limitación son las malas vistas.',
    },
    {
      id: 'joint-contrastive',
      label: 'Porque los modelos con buenas vistas entrenan imágenes y texto juntos mediante una única pérdida contrastiva.',
      correct: false,
      feedback: 'Lo sorprendente del resultado es que cada modalidad se entrena por separado con su propio JEPA y aun así convergen a la misma geometría salvo una rotación.',
    },
  ];
</script>

<ModuleShell
  moduleId="lenguaje"
  titleBefore="¿Todos los modelos ven el "
  titleAccent="mismo mundo"
  titleAfter="?"
  lead="Al llevar JEPA al texto y a visión-lenguaje aparece una cuestión más profunda: si dos redes aprenden por separado sobre modalidades distintas, ¿convergen a la misma representación?"
  checkQuestion="Según el estudio de Platonic JEPA, ¿por qué entrenar con «buenas vistas» alinea texto y visión mucho más rápido que la predicción del siguiente token?"
  {checkOptions}
>
  {#snippet experiment()}
    <div class="mb-3 [&_.controls]:mt-0">
      <Chips bind:value={lab} options={LABS} label="Seleccionar simulación del Módulo 05" />
    </div>

    {#if lab === 'platonic'}
      <PlatonicDemo />
    {:else if lab === 'vljepa'}
      <VljepaDemo />
    {:else}
      <LlmJepaDemo />
    {/if}
  {/snippet}

  {#snippet intuition()}
    <p>
      Durante años pareció que JEPA pertenecía a la visión y la predicción del siguiente token (NTP) al lenguaje. <b>LLM-JEPA</b> (sep 2025) mostró que ambos objetivos se complementan: cuando existen dos vistas del mismo contenido (por ejemplo, una descripción y su código o consulta SQL), añade <code>k</code> tokens <code>[PRED]</code> al final de la primera vista y exige que el propio LLM prediga el embedding de la segunda mediante similitud coseno, sin añadir coste alguno en inferencia.
    </p>
    <p>
      <b>VL-JEPA</b> (dic 2025 / rev feb 2026) aplicó este principio directamente a modelos visión-lenguaje: en lugar de generar tokens autorregresivos en cada fotograma, predice el <b>embedding continuo del texto objetivo</b> desde la entrada visual y activa un decodificador textual ligero solo de forma selectiva cuando la representación cambia lo suficiente (~50 % menos parámetros entrenables y ~3× menos operaciones de decodificación).
    </p>
    <p>
      Finalmente, <b>Platonic JEPA</b> (Balestriero y LeCun, oct 2026) formalizó la hipótesis de la representación platónica como teorema bajo supuestos idealizados: cuando las vistas positivas de cada modalidad reflejan el mismo estado del mundo (<b>buenas vistas</b>, como dos descripciones independientes de una foto), JEPAs entrenados por separado convergen a la misma representación salvo una rotación <code>Q<sub>m</sub></code>. Bajo esta lente, predecir el siguiente token equivale a un JEPA de <b>malas vistas</b> (~42× menos eficiente en muestras; un JEPA de texto de 109M se alinea mejor con encoders visuales que LLMs de 72B), aunque las condiciones matemáticas de la prueba siguen hoy bajo debate activo.
    </p>
  {/snippet}

  {#snippet summary()}
    <ol class="key-list">
      <li><span><b>LLM-JEPA (2025):</b> suma una pérdida latente entre vistas duales (texto/código) usando tokens <code>[PRED]</code> y máscara causal por bloques, sin coste en inferencia.</span></li>
      <li><span><b>VL-JEPA (2026):</b> predice embeddings continuos de texto desde visión con decodificación selectiva (~50 % menos parámetros entrenables, ~3× menos decodificaciones).</span></li>
      <li><span><b>Convergencia platónica y rigor (2026):</b> con buenas vistas distintas modalidades coinciden salvo una rotación <code>Q<sub>m</sub></code>; la demostración formal cuenta con una crítica publicada en nov 2026.</span></li>
    </ol>
  {/snippet}

  {#snippet math()}
    <div class="eq-block">
      <h3 class="font-display text-[1.02rem] font-bold text-ink">1. Objetivo híbrido de LLM-JEPA (2025)</h3>
      <div class="eq mt-2">L<sub>LLM-JEPA</sub> = L<sub>siguiente token</sub> + λ · (1 − cos( Pred<sub>k</sub>(Enc(<span class="k-ctx">texto</span>)), Enc(<span class="k-tgt">código</span>) ))</div>
      <p class="eq-note">
        El embedding de cada vista se toma del estado oculto del último token en la última capa. Una máscara de atención causal por bloques coloca ambas vistas en la misma ventana impidiendo que se miren entre sí (dos pasadas hacia adelante en vez de tres). El predictor son <code>k</code> tokens <code>[PRED]</code> (<code>k = 0</code> equivale al predictor identidad); el paper explora <code>λ ∈ &#123;0.5, 1, 2, 4&#125;</code>.
      </p>
    </div>

    <div class="eq-block">
      <h3 class="font-display text-[1.02rem] font-bold text-ink">2. Predicción continua y disparo selectivo en VL-JEPA (2025/2026)</h3>
      <div class="eq mt-2">ŝ<sub>texto</sub> = Pred( Enc<sub>vis</sub>(<span class="k-ctx">x<sub>vis</sub></span>), q ) &nbsp;&nbsp;·&nbsp;&nbsp; L<sub>VL-JEPA</sub> = D( <span class="k-pred">ŝ<sub>texto</sub></span>, Enc<sub>texto</sub>(<span class="k-tgt">y<sub>texto</sub></span>) )</div>
      <div class="eq">Decodificar texto solo si &nbsp; ‖ ŝ<sub>texto</sub>(t) − ŝ<sub>texto</sub>(t−1) ‖ &gt; δ</div>
      <p class="eq-note">
        La red mantiene actualizada una predicción continua del significado en el espacio de embeddings textuales y solo invoca el decodificador de lenguaje cuando detecta un cambio semántico relevante.
      </p>
    </div>

    <div class="eq-block">
      <h3 class="font-display text-[1.02rem] font-bold text-ink">3. Alineación rotacional en Platonic JEPA (oct 2026)</h3>
      <div class="eq mt-2">f<sub>m</sub>( g<sub>m</sub>(z) ) = Q<sub>m</sub> · h*(z) &nbsp;&nbsp;⇒&nbsp;&nbsp; Z<sub>A</sub> ≈ Z<sub>B</sub> · Q<sub>A</sub>Q<sub>B</sub>ᵀ</div>
      <p class="eq-note">
        <code>z</code> es un estado del mundo, <code>g<sub>m</sub></code> lo renderiza en la modalidad <code>m</code> (píxeles o texto) y <code>f<sub>m</sub></code> es su encoder. Una matriz ortogonal (rotación) <code>Q<sub>m</sub></code> conserva distancias y ángulos: las dos nubes tienen la misma forma vista desde otro ángulo. Supuestos del teorema: mundo finito, renderizado inyectivo, óptimos de población, predictor identidad y anti-colapso que blanquea con brecha espectral (no cubre predictores aprendidos ni condicionados por acción como V-JEPA 2-AC).
      </p>
    </div>
  {/snippet}

  {#snippet papers()}
    <article class="border border-line border-t-2 border-t-line-strong bg-surface p-4">
      <h3 class="font-display text-[1.05rem] font-bold text-ink">
        LLM-JEPA: Large Language Models Meet Joint Embedding Predictive Architectures
      </h3>
      <p class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.74rem] text-muted">
        <span class="rounded-[3px] bg-ctx-soft px-1.5 py-0.5 font-semibold text-ctx">Lenguaje · sep 2025</span>
        <span>Huang, LeCun &amp; Balestriero</span>
        <span aria-hidden="true">·</span>
        <a href="https://arxiv.org/abs/2509.14252" target="_blank" rel="noopener" class="inline-flex items-center gap-1">
          <span>arXiv:2509.14252</span>
          <Icon name="external" size={12} />
        </a>
      </p>
      <p class="mt-2.5 text-[0.92rem] leading-relaxed text-ink">
        Mejora el ajuste fino en texto a expresiones regulares (NL-RX), matemáticas (GSM8K), texto a SQL (Spider) y análisis de sentimiento (Rotten Tomatoes) en modelos Llama 3, Gemma 2, OpenELM y OLMo, con menor sobreajuste; también se evalúa en pre-entrenamiento desde cero. Su principal límite práctico es requerir pares de vistas; para igualar cómputo proponen aplicar la pérdida JEPA solo a una fracción del lote. Reportan además que texto y código quedan relacionados casi linealmente.
      </p>
    </article>

    <article class="border border-line border-t-2 border-t-pred bg-surface p-4">
      <h3 class="font-display text-[1.05rem] font-bold text-ink">
        VL-JEPA: Joint Embedding Predictive Architecture for Vision-Language
      </h3>
      <p class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.74rem] text-muted">
        <span class="rounded-[3px] bg-pred-soft px-1.5 py-0.5 font-semibold text-pred">Nuevo 2026 · dic 2025 / rev feb 2026</span>
        <span>Meta FAIR &amp; colaboradores</span>
        <span aria-hidden="true">·</span>
        <a href="https://arxiv.org/abs/2512.10942" target="_blank" rel="noopener" class="inline-flex items-center gap-1">
          <span>arXiv:2512.10942</span>
          <Icon name="external" size={12} />
        </a>
      </p>
      <p class="mt-2.5 text-[0.92rem] leading-relaxed text-ink">
        Sustituye la predicción autorregresiva de tokens por predicción continua de embeddings de texto objetivo a partir de entradas visuales, acoplada a un decodificador selectivo. Reporta cerca de un 50 % menos de parámetros entrenables y unas 3× menos operaciones de decodificación frente a enfoques autorregresivos comparables.
      </p>
    </article>

    <article class="border border-line border-t-2 border-t-pred bg-surface p-4">
      <h3 class="font-display text-[1.05rem] font-bold text-ink">
        Proving and Improving the Platonic Representation Hypothesis with JEPAs
      </h3>
      <p class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.74rem] text-muted">
        <span class="rounded-[3px] bg-pred-soft px-1.5 py-0.5 font-semibold text-pred">Nuevo 2026 · 29 oct 2026</span>
        <span>Balestriero &amp; LeCun</span>
        <span aria-hidden="true">·</span>
        <a href="https://arxiv.org/abs/2610.39302" target="_blank" rel="noopener" class="inline-flex items-center gap-1">
          <span>arXiv:2610.39302</span>
          <Icon name="external" size={12} />
        </a>
      </p>
      <div class="mt-2.5 space-y-2 text-[0.92rem] leading-relaxed text-ink">
        <p>
          Evalúa la alineación mediante vecinos mutuos (<i>mutual 10-NN</i> en WIT-1024). Con buenas vistas necesita <b>42 veces menos muestras</b> que NTP sobre el mismo corpus para llegar a la misma alineación (21,6 M frente a 900 M). Un JEPA de texto de <b>109 millones de parámetros</b> entrenado con los textos de 940 M imágenes web se alinea mejor con los encoders visuales de DINOv2 y CLIP que todos los LLMs evaluados (hasta Qwen2.5-72B) y que el encoder de texto de CLIP.
        </p>
        <p class="text-muted">
          Reportan además una ley de escala que predice 85 corridas nuevas tan bien como repetirlas con otra semilla, y unen encoders entrenados por separado mediante una sola rotación para generar descripciones (CIDEr 0,838 en COCO). Reinterpretan NTP como un JEPA de malas vistas cuyo término anti-colapso es la log-partición del softmax.
        </p>
      </div>
    </article>

    <article class="border border-line border-t-[3px] border-t-tgt bg-surface p-4" aria-label="Nota de rigor científico sobre la prueba platónica">
      <h3 class="font-display text-[1.05rem] font-bold text-ink">
        Nota de rigor científico (nov 2026): debate sobre la prueba platónica
      </h3>
      <p class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.74rem] text-muted">
        <span class="rounded-[3px] bg-tgt-soft px-1.5 py-0.5 font-semibold text-tgt">Crítica técnica · nov 2026</span>
        <span>Xin Li</span>
        <span aria-hidden="true">·</span>
        <a href="https://arxiv.org/abs/2611.16182" target="_blank" rel="noopener" class="inline-flex items-center gap-1">
          <span>arXiv:2611.16182</span>
          <Icon name="external" size={12} />
        </a>
      </p>
      <p class="mt-2.5 text-[0.92rem] leading-relaxed text-ink">
        En <i>«Same-State Pairs Make One JEPA Proof of the Platonic Representation Hypothesis Vacuous»</i>, Xin Li señala que, bajo el supuesto de pares positivos generados exactamente por el mismo estado del mundo (<i>same-state pairs</i>), un paso clave de la prueba teórica queda vacuo. Esta observación no borra los resultados empíricos de eficiencia con buenas vistas (21,6 M frente a 900 M muestras), pero ilustra la ciencia en marcha: los supuestos matemáticos detrás de la convergencia universal siguen siendo objeto de revisión activa.
      </p>
    </article>
  {/snippet}
</ModuleShell>
