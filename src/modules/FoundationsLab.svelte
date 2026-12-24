<script lang="ts">
  import { MODULE_BY_ID, type ModuleId } from '../lib/curriculum';
  import { atlas } from '../lib/store.svelte';
  import Chips from '../lib/Chips.svelte';
  import Icon from '../lib/Icon.svelte';
  import DistanceDemo from '../demos/DistanceDemo.svelte';
  import GradientDemo from '../demos/GradientDemo.svelte';
  import GaussDemo from '../demos/GaussDemo.svelte';
  import EntropyDemo from '../demos/EntropyDemo.svelte';
  import CemDemo from '../demos/CemDemo.svelte';
  import AttentionDemo from '../demos/AttentionDemo.svelte';
  import SslDiagram from '../demos/SslDiagram.svelte';
  import RankDemo from '../demos/RankDemo.svelte';

  type FoundationId = 'f1' | 'f2' | 'f3' | 'f4' | 'f5' | 'f6' | 'f7' | 'f8';

  interface ModuleLink {
    id: ModuleId;
    usage: string;
  }

  interface FoundationItem {
    id: FoundationId;
    code: string;
    chipLabel: string;
    title: string;
    domain: string;
    oneliner: string;
    intuition: string;
    nuance: string;
    formulaTitle: string;
    formulaNote: string;
    modules: ModuleLink[];
    labNote: string;
  }

  const FOUNDATIONS: FoundationItem[] = [
    {
      id: 'f1',
      code: 'F1',
      chipLabel: 'F1 · Vectores y distancias',
      title: 'F1 · Vectores, normas L1/L2 y similitud coseno',
      domain: 'Álgebra lineal',
      oneliner: 'Una representación es una lista de números; entrenar un JEPA consiste en acercar el vector predicho al objetivo mediante una regla de distancia.',
      intuition:
        'Cada parche de imagen, franja de audio o fragmento de texto se transforma en un vector dentro del espacio latente. El error de predicción es la resta entre la representación estimada y la real (e = ŝ − s), y las normas convierten ese vector en un número que se puede minimizar: L2 mide la distancia euclídea en línea recta, L1 suma el error absoluto por coordenada y la similitud coseno compara únicamente la orientación de las flechas.',
      nuance:
        'La elección cambia cómo aprende la red: con L2 al cuadrado los errores grandes dominan el gradiente, mientras que L1 empuja siempre con magnitud constante y ofrece entrenamientos más estables frente a parches atípicos (razón por la que V-JEPA adopta L1). Además, si los vectores están normalizados a longitud 1, minimizar L2 equivale exactamente a maximizar el coseno.',
      formulaTitle: 'Normas L1, L2 y similitud coseno',
      formulaNote:
        'I-JEPA minimiza L2 al cuadrado promediado (MSE), V-JEPA y V-JEPA 2-AC emplean L1, y LLM-JEPA usa 1 − cos.',
      modules: [
        { id: 'nucleo', usage: 'I-JEPA mide el error de los cuatro bloques objetivo con norma L2.' },
        { id: 'modalidades', usage: 'V-JEPA cambia a norma L1 sobre tubos 3D para ganar estabilidad.' },
        { id: 'lenguaje', usage: 'LLM-JEPA alinea vistas de texto y código con distancia coseno.' },
      ],
      labNote: 'Imprescindible desde la Fase 1 (mini I-JEPA en CIFAR-10).',
    },
    {
      id: 'f2',
      code: 'F2',
      chipLabel: 'F2 · Gradiente',
      title: 'F2 · Optimización por gradiente, momentum y EMA',
      domain: 'Cálculo y optimización',
      oneliner: 'Entrenar es bajar un paisaje de pérdida guiado por la pendiente local; stop-gradient y EMA impiden que el blanco se mueva hacia el atajo trivial.',
      intuition:
        'Una red ajusta millones de pesos dando pasos en dirección opuesta al gradiente (−∇L) con una tasa de aprendizaje η, normalmente estimada sobre mini-lotes mediante AdamW. Comprender el gradiente permite entender la pieza más repetida de JEPA: stop-gradient bloquea el flujo de derivadas hacia el encoder objetivo para que el alumno deba perseguir un blanco que no puede desplazarse hacia él.',
      nuance:
        'Si η es demasiado alta, la optimización oscila y diverge; si es demasiado baja, apenas avanza. En I-JEPA y V-JEPA, el encoder objetivo no se actualiza con el optimizador sino fuera del gradiente mediante una media móvil exponencial (EMA) lenta de los pesos del encoder de contexto.',
      formulaTitle: 'Descenso por gradiente y actualización EMA',
      formulaNote:
        'En PyTorch, stop-gradient se escribe con .detach() o dentro de torch.no_grad(), y la EMA se aplica manualmente tras optimizer.step().',
      modules: [
        { id: 'nucleo', usage: 'Paso 3 de I-JEPA: el encoder objetivo evalúa sin gradiente y se actualiza por EMA.' },
        { id: 'colapso', usage: 'BYOL convierte la asimetría stop-gradient + EMA en su freno anti-colapso.' },
      ],
      labNote: 'Clave en las Fases 1 y 2 para provocar y diagnosticar el colapso.',
    },
    {
      id: 'f3',
      code: 'F3',
      chipLabel: 'F3 · La gaussiana',
      title: 'F3 · Probabilidad, covarianza y gaussiana isotrópica',
      domain: 'Probabilidad',
      oneliner: 'Dos parámetros definen una campana en 1D y una matriz de covarianza define su forma en alta dimensión: la esfera isotrópica es la geometría ideal de los embeddings.',
      intuition:
        'La distribución normal N(μ, σ²) describe cantidades con centro μ y dispersión σ; en código se muestrea desplazando y escalando ruido estándar (x = μ + σ·ε). En muchas dimensiones, la matriz de covarianza Σ indica cuánto se estira la nube en cada eje y si dos coordenadas varían juntas. Cuando Σ es la identidad (misma varianza en todas las direcciones y sin correlaciones), se obtiene una gaussiana isotrópica.',
      nuance:
        'Entre todas las distribuciones con varianza fija, la gaussiana es la de máxima entropía. Por eso LeJEPA demuestra que la gaussiana isotrópica minimiza el riesgo esperado sobre tareas desconocidas, y SIGReg la verifica proyectando la nube sobre direcciones aleatorias 1D para comprobar si cada sombra conserva forma de campana.',
      formulaTitle: 'Densidad normal y truco de reparametrización',
      formulaNote:
        'Las estadísticas calculadas sobre un lote pequeño tienen ruido muestral; por eso los regularizadores de lote sufren con batches muy reducidos.',
      modules: [
        { id: 'colapso', usage: 'LeJEPA (SIGReg) empuja la nube de representaciones hacia N(0, I) sin EMA.' },
        { id: 'world-models', usage: 'CEM muestrea secuencias candidatas de acciones a partir de una gaussiana.' },
      ],
      labNote: 'Base estadística para la Fase 2 (comparativa VICReg frente a SIGReg).',
    },
    {
      id: 'f4',
      code: 'F4',
      chipLabel: 'F4 · Entropía y KL',
      title: 'F4 · Entropía, cross-entropy y divergencia KL',
      domain: 'Teoría de la información',
      oneliner: 'La entropía mide la incertidumbre real, la cross-entropy la sorpresa del modelo y la divergencia KL la brecha entre ambas distribuciones.',
      intuition:
        'Cuando un evento ocurre con probabilidad p, su sorpresa es −log p. La entropía H(p) promedia esa sorpresa bajo la realidad; la cross-entropy H(p, q) la promedia usando las probabilidades q que predijo el modelo, y nunca puede bajar de H(p). La diferencia entre ambas es la divergencia KL(p ‖ q) ≥ 0, que cuantifica cuánto se aleja q de p.',
      nuance:
        'Los modelos generativos y los LLMs minimizan cross-entropy porque reparten probabilidad sobre todo el vocabulario o los píxeles. Los JEPA sustituyen esa pérdida por distancias entre vectores, pero la teoría de la información reaparece en tres puntos clave: en el término KL de S-JEPA, en el objetivo híbrido de LLM-JEPA y en el rango efectivo de los autovalores.',
      formulaTitle: 'Entropía, cross-entropy, KL y softmax',
      formulaNote:
        'La KL no es simétrica (KL(p ‖ q) ≠ KL(q ‖ p)). En clasificación y LLMs con respuesta única, H(p, q) se reduce a −log q(correcta) tras softmax.',
      modules: [
        { id: 'colapso', usage: 'S-JEPA añade β · KL(posterior ‖ prior) para limitar la información de z; el rango efectivo usa entropía.' },
        { id: 'lenguaje', usage: 'LLM-JEPA combina la cross-entropy del siguiente token con una pérdida latente coseno.' },
      ],
      labNote: 'Necesaria en la Fase 2 (rango efectivo) y la Fase 6 (LLM-JEPA).',
    },
    {
      id: 'f5',
      code: 'F5',
      chipLabel: 'F5 · CEM (planificar)',
      title: 'F5 · Cross-Entropy Method (CEM): planificar sin gradientes',
      domain: 'Optimización por muestreo',
      oneliner: 'Pese al nombre similar al de F4, CEM no es una pérdida sino un algoritmo de búsqueda iterativa: muestrea planes, conserva las élites y estrecha la campana.',
      intuition:
        'Dado un modelo del mundo que imagina el estado futuro tras una secuencia de acciones, planificar equivale a buscar la secuencia que minimiza la energía (distancia a la representación meta). CEM inicia una gaussiana sobre acciones, evalúa N trayectorias candidatas en paralelo, selecciona las K de menor energía (élites) y reajusta media y desviación hacia ellas durante varias iteraciones.',
      nuance:
        'El descenso por gradiente sobre el predictor suele quedar atrapado en valles falsos; CEM solo necesita evaluar la energía y explora múltiples regiones en paralelo sobre la GPU. Acoplado a control predictivo por modelo (MPC), el agente ejecuta únicamente el primer paso del plan, observa el mundo real y vuelve a planificar.',
      formulaTitle: 'Energía de planificación y actualización CEM',
      formulaNote:
        'Cuidado con el vocabulario: cross-entropy (F4) es una pérdida de clasificación; Cross-Entropy Method (F5) es un optimizador por muestreo.',
      modules: [
        { id: 'world-models', usage: 'V-JEPA 2-AC y Saltos cortos usan CEM + MPC para planificar acciones en espacio latente.' },
      ],
      labNote: 'Se implementa en unas 15 líneas en la Fase 5 (modelo del mundo).',
    },
    {
      id: 'f6',
      code: 'F6',
      chipLabel: 'F6 · Transformers y ViT',
      title: 'F6 · Atención, Transformers y Vision Transformers (ViT)',
      domain: 'Arquitectura',
      oneliner: 'Un ViT trocea la imagen en parches con posición y permite que cada token consulte a todos los demás mediante productos punto normalizados.',
      intuition:
        'Para procesar una imagen con un Transformer, se divide en parches cuadrados (por ejemplo, 16×16 píxeles), cada parche se proyecta a un vector token y se le suma su embedding posicional. En cada capa de atención, cada token genera una consulta (Q), una clave (K) y un valor (V): los productos punto Q·Kᵀ pasan por una softmax para ponderar cuánto aporta cada valor V.',
      nuance:
        'Esta estructura encaja de forma directa con JEPA: al encoder de contexto se le entregan únicamente los tokens visibles (los ocultos ni siquiera se procesan), mientras que el predictor —un ViT más estrecho— recibe esos tokens junto con tokens de máscara sumados a las posiciones que debe predecir. En V-JEPA 2-AC y LLMs se emplea atención causal para impedir mirar al futuro.',
      formulaTitle: 'Atención de producto punto escalado',
      formulaNote:
        'Dividir por √d evita que los productos punto saturen la softmax. Como su coste es cuadrático en el número de tokens, V-JEPA agrupa el video en tubelets (2×16×16).',
      modules: [
        { id: 'nucleo', usage: 'I-JEPA utiliza un ViT para el encoder de contexto y un ViT más estrecho como predictor.' },
        { id: 'modalidades', usage: 'A-JEPA y V-JEPA reutilizan ViTs cambiando únicamente la geometría de tokens y máscaras.' },
      ],
      labNote: 'En la Fase 1 un ViT-Tiny sobre CIFAR-10 (32×32, parches de 4) produce 64 tokens.',
    },
    {
      id: 'f7',
      code: 'F7',
      chipLabel: 'F7 · Familias SSL',
      title: 'F7 · Aprendizaje auto-supervisado: generativo, contrastivo y predictivo',
      domain: 'Paradigmas SSL',
      oneliner: 'Sin etiquetas, la tarea sustituta decide qué aprende la red: reconstruir entradas, separar pares negativos o predecir representaciones ocultas.',
      intuition:
        'Las familias auto-supervisadas se distinguen por dos decisiones: en qué espacio miden el error y cómo impiden soluciones triviales. Los modelos generativos (MAE, GPT) reconstruyen píxeles o tokens y no colapsan, pero invierten capacidad en detalles impredecibles. Los métodos contrastivos (SimCLR, CLIP) comparan vectores en espacio latente empujando pares negativos con InfoNCE, mientras los no contrastivos (BYOL, VICReg) eliminan los negativos usando asimetría o regularización explícita.',
      nuance:
        'JEPA pertenece a la familia predictiva en espacio latente: en lugar de exigir invarianza frente a aumentos manuales de color o recorte (que introducen sesgos dependientes del dominio), predice la representación de partes ocultas a partir de un contexto visible condicionado por su posición.',
      formulaTitle: 'Pérdida contrastiva InfoNCE frente a predicción latente',
      formulaNote:
        'InfoNCE es una cross-entropy sobre cuál elemento del lote corresponde a la pareja positiva z⁺; JEPA evita la búsqueda de negativos y los aumentos manuales.',
      modules: [
        { id: 'nucleo', usage: 'Sitúa a I-JEPA frente a los modelos generativos (MAE) y los métodos con aumentos.' },
        { id: 'colapso', usage: 'Conecta BYOL, VICReg y LeJEPA como evoluciones no contrastivas contra el colapso.' },
      ],
      labNote: 'Aporta el mapa conceptual para interpretar cualquier ablación de SSL.',
    },
    {
      id: 'f8',
      code: 'F8',
      chipLabel: 'F8 · Colapso con números',
      title: 'F8 · Colapso con números: autovalores y rango efectivo',
      domain: 'Álgebra lineal y estadística',
      oneliner: 'La pérdida de un JEPA puede bajar a cero mientras la red deja de aprender; los autovalores de la covarianza y el rango efectivo delatan el colapso al instante.',
      intuition:
        'En el colapso total, todos los embeddings caen en el mismo vector; en el colapso dimensional, los puntos siguen separados pero viven aplastados en un subespacio pequeño. Al calcular la matriz de covarianza Σ de un lote de representaciones, sus autovalores indican cuánta varianza sobrevive en cada dirección: el rango efectivo —la exponencial de la entropía de los autovalores normalizados— vale d si se usan todas las dimensiones y 1 si todo colapsó en una línea.',
      nuance:
        'Bajo esta métrica, cada mecanismo anti-colapso actúa sobre el espectro: BYOL mantiene los autovalores vivos mediante EMA + stop-gradient; VICReg exige desviación ≥ 1 por eje y covarianza cruzada nula; y SIGReg fuerza isotropía completa. Precaución práctica: evalúa siempre con lotes más grandes que la dimensión d, o el rango quedará acotado por el tamaño del lote.',
      formulaTitle: 'Covarianza empírica, autovalores y rango efectivo',
      formulaNote:
        'En PyTorch se calcula en dos llamadas: torch.cov(z.T) y torch.linalg.eigvalsh. Vigila siempre el rango efectivo junto con la pérdida.',
      modules: [
        { id: 'colapso', usage: 'Métrica central para comparar sin freno, BYOL, VICReg y LeJEPA (SIGReg).' },
      ],
      labNote: 'Métrica obligatoria de diagnóstico en la Fase 1 y la Fase 2.',
    },
  ];

  const CHIP_OPTIONS = FOUNDATIONS.map((f) => ({ value: f.id, label: f.chipLabel }));

  let active = $state<FoundationId>('f1');
  const currentIdx = $derived(FOUNDATIONS.findIndex((f) => f.id === active));
  const current = $derived(FOUNDATIONS[currentIdx]);
  const prevItem = $derived(currentIdx > 0 ? FOUNDATIONS[currentIdx - 1] : null);
  const nextItem = $derived(currentIdx < FOUNDATIONS.length - 1 ? FOUNDATIONS[currentIdx + 1] : null);

  function selectFoundation(id: FoundationId) {
    active = id;
  }
</script>

<div class="mx-auto max-w-[1320px] px-4 pt-6 pb-20 sm:px-6 lg:px-8">
  <!-- Broadsheet opener: NO eyebrow above H1 -->
  <header class="pb-6">
    <div class="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <div class="min-w-0">
        <h1 class="font-display text-[clamp(1.9rem,3.8vw,2.75rem)] leading-[1.08] font-extrabold tracking-[-.025em] text-ink">
          Caja de Fundamentos
        </h1>
        <div class="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.82rem] text-muted">
          <span class="rounded-[2px] bg-ctx-soft px-2 py-0.5 font-mono text-[0.74rem] font-semibold text-ctx">F1–F8</span>
          <span>8 conceptos base</span>
          <span>8 simulaciones interactivas</span>
        </div>
        <p class="mt-3 max-w-[66ch] text-[1.02rem] leading-[1.58] text-muted">
          No hace falta un doctorado para leer los papers de JEPA, pero sí comodidad con ocho ideas que la literatura da por sabidas. Toca cada simulación, consulta su ecuación mínima y salta directamente al módulo del Atlas donde se aplica.
        </p>
      </div>

      <div class="flex shrink-0 flex-wrap gap-2">
        <button type="button" onclick={() => atlas.goTo({ view: 'map' })} class="chip">
          <Icon name="map" size={14} />
          <span>Mapa conceptual</span>
        </button>
        <button type="button" onclick={() => atlas.goModule('nucleo')} class="chip go">
          <span>Ir al Módulo 01</span>
          <Icon name="arrow-right" size={14} />
        </button>
      </div>
    </div>
  </header>

  <!-- Double-rule broadsheet transition into active foundation workspace -->
  <div class="rule-double pt-6">
    <!-- Compact 8-pill selector -->
    <div class="[&_.controls]:mt-0">
      <Chips
        bind:value={active}
        options={CHIP_OPTIONS}
        label="Seleccionar fundamento del F1 al F8"
      />
    </div>

    <!-- Active foundation header & workspace (mounts ONLY 1 of 8 demos at a time) -->
    {#key active}
      <div class="stratum-enter mt-6 space-y-7">
        <section class="border-b border-line pb-4" aria-label="Resumen del fundamento activo">
          <h2 class="font-display text-[1.45rem] leading-tight font-bold text-ink">
            {current.title}
          </h2>
          <div class="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.84rem] text-muted">
            <span class="font-mono text-[0.74rem] font-semibold text-pred">{current.code}</span>
            <span>{current.domain}</span>
          </div>
          <p class="mt-2.5 max-w-[70ch] text-[0.98rem] leading-relaxed text-ink">
            {current.oneliner}
          </p>
        </section>

        <!-- Single mounted demo -->
        <section aria-label="Simulación interactiva de {current.code}">
          {#if active === 'f1'}
            <DistanceDemo />
          {:else if active === 'f2'}
            <GradientDemo />
          {:else if active === 'f3'}
            <GaussDemo />
          {:else if active === 'f4'}
            <EntropyDemo />
          {:else if active === 'f5'}
            <CemDemo />
          {:else if active === 'f6'}
            <AttentionDemo />
          {:else if active === 'f7'}
            <SslDiagram />
          {:else}
            <RankDemo />
          {/if}
        </section>

        <!-- Intuition + minimal formula alongside direct Atlas module links -->
        <section class="grid gap-6 border-t border-line pt-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(280px,1fr)] lg:items-start">
          <div class="space-y-5">
            <div class="prose-col">
              <p>{current.intuition}</p>
              <p class="text-muted">{current.nuance}</p>
            </div>

            <div class="eq-block">
              <h3 class="font-display text-[1.02rem] font-bold text-ink">{current.formulaTitle}</h3>
              <div class="mt-2">
                {#if active === 'f1'}
                  <div class="eq">‖e‖₁ = |e₁| + |e₂| + … + |e<sub>d</sub>| &nbsp;&nbsp;·&nbsp;&nbsp; ‖e‖₂ = √(e₁² + e₂² + … + e<sub>d</sub>²)</div>
                  <div class="eq">cos(a, b) = (a · b) / (‖a‖₂ ‖b‖₂) &nbsp;&nbsp;con&nbsp;&nbsp; e = ŝ − s</div>
                {:else if active === 'f2'}
                  <div class="eq">w ← w − η · ∇<sub>w</sub>L(w)</div>
                  <div class="eq">EMA: θ̄ ← τ · θ̄ + (1 − τ) · θ &nbsp;&nbsp;(τ: 0.996 → 1)</div>
                {:else if active === 'f3'}
                  <div class="eq">p(x) = 1 / (σ√(2π)) · exp( −(x − μ)² / (2σ²) )</div>
                  <div class="eq">x = μ + σ · ε, &nbsp;&nbsp;ε ~ N(0, 1) &nbsp;&nbsp;·&nbsp;&nbsp; isotropía: Σ = I</div>
                {:else if active === 'f4'}
                  <div class="eq">H(p) = −Σ<sub>x</sub> p(x) log p(x) &nbsp;&nbsp;·&nbsp;&nbsp; H(p, q) = −Σ<sub>x</sub> p(x) log q(x)</div>
                  <div class="eq">KL(p ‖ q) = Σ<sub>x</sub> p(x) log( p(x) / q(x) ) = H(p, q) − H(p)</div>
                  <div class="eq">softmax(z)<sub>i</sub> = exp(z<sub>i</sub>) / Σ<sub>j</sub> exp(z<sub>j</sub>)</div>
                {:else if active === 'f5'}
                  <div class="eq">E(a₁..a<sub>T</sub>) = ‖ P(s, a₁..a<sub>T</sub>) − s<sub>meta</sub> ‖₁</div>
                  <div class="eq">a<sup>(n)</sup> = μ + σ · ε<sup>(n)</sup> &nbsp;&nbsp;⇒&nbsp;&nbsp; μ ← media(élites), &nbsp;σ ← desv(élites)</div>
                {:else if active === 'f6'}
                  <div class="eq">Atención(Q, K, V) = softmax( Q · Kᵀ / √d ) · V</div>
                {:else if active === 'f7'}
                  <div class="eq">InfoNCE = −log [ exp(cos(z, z⁺) / τ) / Σ<sub>k</sub> exp(cos(z, z<sub>k</sub>) / τ) ]</div>
                {:else}
                  <div class="eq">Σ = (1 / (N − 1)) Σ<sub>n</sub> (z<sub>n</sub> − z̄)(z<sub>n</sub> − z̄)ᵀ &nbsp;&nbsp;·&nbsp;&nbsp; autovalores λ₁ ≥ … ≥ λ<sub>d</sub></div>
                  <div class="eq">rango efectivo = exp( −Σ<sub>i</sub> p<sub>i</sub> log p<sub>i</sub> ), &nbsp;&nbsp;p<sub>i</sub> = λ<sub>i</sub> / Σ<sub>j</sub> λ<sub>j</sub></div>
                {/if}
              </div>
              <p class="eq-note">{current.formulaNote}</p>
            </div>
          </div>

          <aside
            class="border border-line border-t-[3px] border-t-ctx bg-surface p-5"
            aria-label="Módulos del Atlas que usan {current.code}"
          >
            <h3 class="font-display text-[1.04rem] font-bold text-ink">
              Dónde se aplica en el Atlas
            </h3>
            <p class="mt-1 text-[0.86rem] leading-relaxed text-muted">
              Pulsa un módulo para ver este concepto operando dentro de una arquitectura JEPA real.
            </p>

            <ul class="mt-4 divide-y divide-line border-y border-line">
              {#each current.modules as link}
                {@const mod = MODULE_BY_ID[link.id]}
                <li class="py-3">
                  <button
                    type="button"
                    onclick={() => atlas.goModule(mod.id)}
                    class="group flex w-full cursor-pointer items-start justify-between gap-3 bg-transparent text-left"
                  >
                    <div class="min-w-0">
                      <span class="block font-display text-[0.96rem] font-bold text-ink group-hover:text-ctx">
                        {mod.num} · {mod.shortTitle}
                      </span>
                      <span class="mt-0.5 block font-mono text-[0.7rem] text-ctx">{mod.groupLabel} · {mod.papersSummary}</span>
                      <span class="mt-1.5 block text-[0.85rem] leading-relaxed text-muted">{link.usage}</span>
                    </div>
                    <Icon name="arrow-right" size={14} class="mt-1 shrink-0 text-muted group-hover:text-ctx" />
                  </button>
                </li>
              {/each}
            </ul>

            <div class="mt-4 border-t border-line pt-3.5 text-[0.85rem] text-muted">
              <p><b class="text-ink">En práctica:</b> {current.labNote}</p>
              <button
                type="button"
                onclick={() => atlas.goTo({ view: 'lab' })}
                class="chip mt-3 w-full justify-center text-[0.82rem]"
              >
                <Icon name="code" size={14} />
                <span>Abrir guía práctica e investigación</span>
              </button>
            </div>
          </aside>
        </section>
      </div>
    {/key}

    <!-- Step-by-step navigation across F1–F8 -->
    <nav
      aria-label="Navegación entre fundamentos"
      class="rule-double mt-10 flex flex-wrap items-center justify-between gap-3 pt-5"
    >
      {#if prevItem}
        <button type="button" onclick={() => selectFoundation(prevItem.id)} class="chip">
          <Icon name="arrow-left" size={14} />
          <span>Anterior: {prevItem.chipLabel}</span>
        </button>
      {:else}
        <button type="button" onclick={() => atlas.goTo({ view: 'map' })} class="chip">
          <Icon name="map" size={14} />
          <span>Volver al mapa conceptual</span>
        </button>
      {/if}

      {#if nextItem}
        <button type="button" onclick={() => selectFoundation(nextItem.id)} class="chip go">
          <span>Siguiente: {nextItem.chipLabel}</span>
          <Icon name="arrow-right" size={14} />
        </button>
      {:else}
        <button type="button" onclick={() => atlas.goModule('nucleo')} class="chip go">
          <span>Empezar por el Módulo 01</span>
          <Icon name="arrow-right" size={14} />
        </button>
      {/if}
    </nav>

    <!-- Curated external reading shelf -->
    <section class="mt-8 border border-line border-t-2 border-t-line-strong bg-surface p-5" aria-label="Referencias para profundizar">
      <h2 class="font-display text-[1.08rem] font-bold text-ink">Referencias recomendadas para profundizar</h2>
      <p class="mt-1.5 max-w-[74ch] text-[0.9rem] leading-relaxed text-muted">
        Recursos gratuitos y rigurosos si deseas reforzar la base antes o durante las fases prácticas:
      </p>
      <ul class="mt-3 grid gap-2 text-[0.88rem] sm:grid-cols-2 lg:grid-cols-3">
        <li>
          <a href="https://www.3blue1brown.com/topics/linear-algebra" target="_blank" rel="noopener" class="inline-flex items-center gap-1">
            <span>Essence of Linear Algebra (3Blue1Brown)</span>
            <Icon name="external" size={12} />
          </a>
        </li>
        <li>
          <a href="https://karpathy.ai/zero-to-hero.html" target="_blank" rel="noopener" class="inline-flex items-center gap-1">
            <span>Neural Networks: Zero to Hero (Karpathy)</span>
            <Icon name="external" size={12} />
          </a>
        </li>
        <li>
          <a href="https://jalammar.github.io/illustrated-transformer/" target="_blank" rel="noopener" class="inline-flex items-center gap-1">
            <span>The Illustrated Transformer (Jay Alammar)</span>
            <Icon name="external" size={12} />
          </a>
        </li>
        <li>
          <a href="https://arxiv.org/abs/2010.11929" target="_blank" rel="noopener" class="inline-flex items-center gap-1">
            <span>Vision Transformer · arXiv:2010.11929</span>
            <Icon name="external" size={12} />
          </a>
        </li>
        <li>
          <a href="https://lilianweng.github.io/posts/2021-05-31-contrastive/" target="_blank" rel="noopener" class="inline-flex items-center gap-1">
            <span>Contrastive Representation Learning (L. Weng)</span>
            <Icon name="external" size={12} />
          </a>
        </li>
        <li>
          <a href="https://arxiv.org/abs/2304.12210" target="_blank" rel="noopener" class="inline-flex items-center gap-1">
            <span>A Cookbook of SSL · arXiv:2304.12210</span>
            <Icon name="external" size={12} />
          </a>
        </li>
      </ul>
    </section>
  </div>
</div>
