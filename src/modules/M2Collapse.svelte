<script lang="ts">
  import ModuleShell from '../lib/ModuleShell.svelte';
  import Chips from '../lib/Chips.svelte';
  import Icon from '../lib/Icon.svelte';
  import type { CheckOption } from '../lib/MicroCheck.svelte';
  import CollapseDemo from '../demos/CollapseDemo.svelte';
  import SigregDemo from '../demos/SigregDemo.svelte';
  import SjepaDemo from '../demos/SjepaDemo.svelte';

  type CollapseLab = 'collapse' | 'sigreg' | 'sjepa';
  let lab = $state<CollapseLab>('collapse');

  const LABS: { value: CollapseLab; label: string }[] = [
    { value: 'collapse', label: '1. Sin freno · BYOL · VICReg' },
    { value: 'sigreg', label: '2. LeJEPA: SIGReg en 1D' },
    { value: 'sjepa', label: '3. Futuros múltiples (S-JEPA 2026)' },
  ];

  const checkOptions: CheckOption[] = [
    {
      id: 'sigreg',
      label: 'Sustituye la asimetría heurística (EMA + stop-gradient + curvas) por una regularización teóricamente óptima hacia una gaussiana isotrópica con un solo hiperparámetro.',
      correct: true,
      feedback: 'Exacto. SIGReg elimina EMA, stop-gradient y programaciones de momento, garantizando que la nube de embeddings no colapse con un único parámetro λ.',
    },
    {
      id: 'negatives',
      label: 'Introduce lotes masivos de ejemplos negativos para empujar imágenes distintas lejos entre sí.',
      correct: false,
      feedback: 'Esa es la receta contrastiva (SimCLR o MoCo). Tanto BYOL como VICReg y SIGReg evitan el colapso sin pares negativos.',
    },
    {
      id: 'pixels',
      label: 'Añade un decoder de píxeles al final de la red para obligarla a conservar la información de entrada.',
      correct: false,
      feedback: 'LeJEPA opera puramente en el espacio de representaciones; el término SIGReg regula directamente la distribución de los embeddings sin reconstruir píxeles.',
    },
  ];
</script>

<ModuleShell
  moduleId="colapso"
  titleBefore="¿Qué impide que la red haga "
  titleAccent="trampa"
  titleAfter="?"
  lead="Predecir en espacio latente tiene un atajo fatal: devolver siempre el mismo vector logra pérdida cero sin aprender nada. Así evolucionó el anti-colapso: de heurísticas a una prueba matemática óptima."
  checkQuestion="¿Qué diferencia clave aporta SIGReg (LeJEPA) frente a la receta de BYOL (EMA + stop-gradient)?"
  {checkOptions}
>
  {#snippet experiment()}
    <div class="mb-3 [&_.controls]:mt-0">
      <Chips bind:value={lab} options={LABS} label="Seleccionar simulación del Módulo 02" />
    </div>

    {#if lab === 'collapse'}
      <CollapseDemo />
    {:else if lab === 'sigreg'}
      <SigregDemo />
    {:else}
      <SjepaDemo />
    {/if}
  {/snippet}

  {#snippet intuition()}
    <p>
      Si solo exiges que dos vistas de una escena produzcan vectores parecidos, la solución más fácil para el optimizador es mandar todas las entradas al mismo punto (<b>colapso completo</b>) o aplastarlas sobre una sola recta (<b>colapso dimensional</b>). El error cae a cero, pero las representaciones pierden toda utilidad.
    </p>
    <p>
      Durante años el problema se resolvió con dos familias de mecanismos. <b>BYOL</b> (2020) introdujo una asimetría: un <span class="k-ctx">encoder alumno</span> con <span class="k-pred">predictor</span> aprende por gradientes mientras un <span class="k-tgt">encoder maestro</span> lo sigue como media móvil lenta (EMA) sin recibir gradientes (<i>stop-gradient</i>); I-JEPA y V-JEPA heredaron esta receta. <b>VICReg</b> (2021) fue directo a la pérdida con tres términos explícitos: invarianza entre vistas, varianza mínima por dimensión y covarianza nula entre dimensiones.
    </p>
    <p>
      En noviembre de 2025, <b>LeJEPA</b> (Balestriero y LeCun) reemplazó esas heurísticas por un teorema: si no conoces de antemano las tareas futuras, la forma óptima para la nube de embeddings es una <b>gaussiana isotrópica</b>. Para forzarla sin costes cuadráticos propusieron <b>SIGReg</b>: proyectar el lote sobre direcciones aleatorias 1D y comprobar mediante el test de Epps-Pulley que cada sombra tenga forma de campana. Sin EMA, sin <i>stop-gradient</i> y con un solo parámetro <code>λ</code>.
    </p>
    <p>
      Quedaba todavía otra pieza del plano original de LeCun (criterio 4): evitar que un predictor determinista entrenado con L2 <b>promedie futuros ambiguos</b> (por ejemplo, responder un híbrido inexistente entre «perro» y «gato» tras un bloque oculto). En noviembre de 2026, <b>S-JEPA</b> (Giakoumoglou et al.) rescató la variable latente estocástica <code>z</code>: durante el entrenamiento un <i>posterior</i> observa contexto y objetivo para proponer <code>z</code>, un <i>prior</i> observa solo el contexto y un término <b>KL</b> impide que <code>z</code> copie la respuesta. En inferencia basta muestrear varios <code>z</code> del prior para obtener múltiples futuros plausibles y un mapa de incertidumbre por parche sin reconstruir píxeles.
    </p>
  {/snippet}

  {#snippet summary()}
    <ol class="key-list">
      <li><span><b>El enemigo número uno:</b> sin restricciones, comparar representaciones converge a vectores constantes con pérdida cero.</span></li>
      <li><span><b>Heurística vs. reglas explícitas:</b> BYOL evita el colapso mediante asimetría (EMA + <i>stop-gradient</i>); VICReg penaliza directamente baja varianza y alta covarianza.</span></li>
      <li><span><b>Prueba óptima (LeJEPA / SIGReg):</b> empuja la nube hacia una gaussiana isotrópica con proyecciones aleatorias 1D y un único hiperparámetro (<code>λ ≈ 0.05</code>).</span></li>
      <li><span><b>Futuros múltiples (S-JEPA, 2026):</b> añade una variable latente <code>z</code> y un término KL (criterio 4 de LeCun) para no promediar continuaciones ambiguas y estimar incertidumbre.</span></li>
    </ol>
  {/snippet}

  {#snippet math()}
    <div class="overflow-x-auto border border-line border-t-2 border-t-line-strong bg-surface">
      <table class="w-full min-w-[600px] border-collapse text-[0.88rem]">
        <thead>
          <tr class="border-b border-line bg-rail font-mono text-[0.72rem] tracking-[.06em] text-muted uppercase">
            <th class="px-3.5 py-2.5 text-left font-semibold">Método</th>
            <th class="px-3.5 py-2.5 text-left font-semibold">Mecanismo anti-colapso</th>
            <th class="px-3.5 py-2.5 text-left font-semibold">Hiperparámetros clave</th>
            <th class="px-3.5 py-2.5 text-left font-semibold">Trucos y coste</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-line">
          <tr>
            <td class="px-3.5 py-3 align-top font-bold text-ink">BYOL (2020)</td>
            <td class="px-3.5 py-3 align-top text-muted">Asimetría: maestro EMA + <i>stop-gradient</i> + predictor solo en la rama alumna.</td>
            <td class="px-3.5 py-3 align-top font-mono text-[0.82rem] text-ink">τ: 0.996 → 1 (coseno)</td>
            <td class="px-3.5 py-3 align-top text-muted">Sin negativos; depende de la curva de momento y arquitectura del predictor; justificación parcial.</td>
          </tr>
          <tr>
            <td class="px-3.5 py-3 align-top font-bold text-ink">VICReg (2021)</td>
            <td class="px-3.5 py-3 align-top text-muted">Tres términos explícitos: Invarianza, Varianza por coordenada y Covarianza cruzada.</td>
            <td class="px-3.5 py-3 align-top font-mono text-[0.82rem] text-ink">Tres pesos: λ, μ, ν</td>
            <td class="px-3.5 py-3 align-top text-muted">Sin EMA ni <i>stop-gradient</i>; matriz de covarianza O(d²); requiere equilibrar tres coeficientes.</td>
          </tr>
          <tr>
            <td class="px-3.5 py-3 align-top font-bold text-ink">LeJEPA / SIGReg (2025)</td>
            <td class="px-3.5 py-3 align-top text-muted">Proyecciones aleatorias 1D + test de normalidad Epps-Pulley hacia gaussiana isotrópica.</td>
            <td class="px-3.5 py-3 align-top font-mono text-[0.82rem] text-ink">Un solo peso: λ (0.05)</td>
            <td class="px-3.5 py-3 align-top text-muted">Sin EMA, sin <i>stop-gradient</i> ni programaciones; coste lineal en el lote; ~50 líneas de código.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="eq-block">
      <h3 class="font-display text-[1.02rem] font-bold text-ink">1. Media móvil exponencial (BYOL)</h3>
      <div class="eq mt-2">θ<sub>maestro</sub> ← τ·θ<sub>maestro</sub> + (1 − τ)·θ<sub>alumna</sub> &nbsp;&nbsp;(τ: 0.996 → 1, coseno)</div>
      <p class="eq-note">
        El <span class="k-tgt">encoder maestro</span> evoluciona como un promedio lento del <span class="k-ctx">encoder alumno</span> y bloquea el paso de gradientes (<i>stop-gradient</i>).
      </p>
    </div>

    <div class="eq-block">
      <h3 class="font-display text-[1.02rem] font-bold text-ink">2. Regularización explícita (VICReg)</h3>
      <div class="eq mt-2">L<sub>VICReg</sub> = λ·‖z − z′‖₂² + μ·máx(0, 1 − std(z)) + ν·Σ<sub>i≠j</sub> cov(z)<sub>ij</sub>²</div>
      <p class="eq-note">
        Invarianza (que dos vistas coincidan), Varianza (que cada coordenada mantenga desviación estándar al menos 1) y Covarianza (que distintas dimensiones no repitan la misma señal).
      </p>
    </div>

    <div class="eq-block">
      <h3 class="font-display text-[1.02rem] font-bold text-ink">3. Regularización gaussiana proyectada (LeJEPA / SIGReg)</h3>
      <div class="eq mt-2">L<sub>LeJEPA</sub> = (1 − λ)·L<sub>pred</sub> + λ·SIGReg(Z)</div>
      <div class="eq">L<sub>pred</sub> = promedio<sub>v</sub> ‖ μ − z<sub>v</sub> ‖₂², &nbsp;&nbsp;μ = media de las vistas globales</div>
      <div class="eq">SIGReg(Z) = promedio<sub>u</sub> EppsPulley( u·z₁, u·z₂, …, u·z<sub>N</sub> )</div>
      <p class="eq-note">
        En cada dirección aleatoria <code>u</code> (256 por defecto, remuestreadas en cada paso), el test de Epps-Pulley compara la función característica empírica contra una normal estándar <code>N(0, 1)</code>. Es diferenciable, tiene gradiente acotado y complejidad lineal respecto al tamaño del lote.
      </p>
    </div>

    <div class="eq-block">
      <h3 class="font-display text-[1.02rem] font-bold text-ink">4. Variable latente estocástica y término KL (S-JEPA, nov 2026)</h3>
      <div class="eq mt-2">L = E<sub>q</sub>[ ‖sg(s<sub>y</sub>) − g(s<sub>x</sub>, z)‖² ] + β · KL( q(z | s<sub>x</sub>, s<sub>y</sub>) ‖ p(z | s<sub>x</sub>) )</div>
      <p class="eq-note">
        <code>q</code> es el posterior y <code>p</code> el prior, ambos gaussianas diagonales de 128 dimensiones; <code>sg</code> es <i>stop-gradient</i> como en I-JEPA y <code>z</code> entra al <span class="k-pred">predictor g</span> como un token adicional. El término KL impide que <code>z</code> copie la respuesta (criterio 4 de LeCun), usando <code>β = 0,01</code> con subida progresiva desde 0 durante el primer 30 % del entrenamiento. Si <code>β = 0</code> y <code>z</code> es determinista, se recupera la forma de la pérdida de I-JEPA (misma forma funcional, no los mismos parámetros).
      </p>
    </div>
  {/snippet}

  {#snippet papers()}
    <article class="border border-line border-t-2 border-t-line-strong bg-surface p-4">
      <h3 class="font-display text-[1.05rem] font-bold text-ink">
        BYOL: Bootstrap Your Own Latent
      </h3>
      <p class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.74rem] text-muted">
        <span class="rounded-[3px] bg-ctx-soft px-1.5 py-0.5 font-semibold text-ctx">Antecedente · 2020</span>
        <span>Grill et al. (DeepMind)</span>
        <span aria-hidden="true">·</span>
        <a href="https://arxiv.org/abs/2006.07733" target="_blank" rel="noopener" class="inline-flex items-center gap-1">
          <span>arXiv:2006.07733</span>
          <Icon name="external" size={12} />
        </a>
      </p>
      <p class="mt-2.5 text-[0.92rem] leading-relaxed text-ink">
        Sorprendió al demostrar que no hacían falta pares negativos ni lotes gigantes (como en SimCLR o MoCo): la combinación de predictor asimétrico, EMA y <i>stop-gradient</i> bastaba en la práctica para evitar el colapso. Aunque BYOL dependía de aumentos manuales de imagen, su mecanismo maestro-alumno fue adoptado directamente por I-JEPA y V-JEPA.
      </p>
    </article>

    <article class="border border-line border-t-2 border-t-line-strong bg-surface p-4">
      <h3 class="font-display text-[1.05rem] font-bold text-ink">
        VICReg: Variance-Invariance-Covariance Regularization
      </h3>
      <p class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.74rem] text-muted">
        <span class="rounded-[3px] bg-ctx-soft px-1.5 py-0.5 font-semibold text-ctx">Antecedente · 2021/2022</span>
        <span>Bardes, Ponce &amp; LeCun (Meta AI)</span>
        <span aria-hidden="true">·</span>
        <a href="https://arxiv.org/abs/2105.04906" target="_blank" rel="noopener" class="inline-flex items-center gap-1">
          <span>arXiv:2105.04906</span>
          <Icon name="external" size={12} />
        </a>
      </p>
      <p class="mt-2.5 text-[0.92rem] leading-relaxed text-ink">
        Aplica la restricción de varianza a cada dimensión por separado sobre el lote (desviación estándar ≥ 1) y penaliza las correlaciones cruzadas para impedir el colapso dimensional, donde los puntos no caen en un único vector pero sí quedan aplastados en un subespacio reducido.
      </p>
    </article>

    <article class="border border-line border-t-2 border-t-pred bg-surface p-4">
      <h3 class="font-display text-[1.05rem] font-bold text-ink">
        LeJEPA: Provable and Scalable Self-Supervised Learning Without the Heuristics
      </h3>
      <p class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.74rem] text-muted">
        <span class="rounded-[3px] bg-pred-soft px-1.5 py-0.5 font-semibold text-pred">Hito teórico · nov 2025</span>
        <span>Balestriero &amp; LeCun</span>
        <span aria-hidden="true">·</span>
        <a href="https://arxiv.org/abs/2511.08544" target="_blank" rel="noopener" class="inline-flex items-center gap-1">
          <span>arXiv:2511.08544</span>
          <Icon name="external" size={12} />
        </a>
      </p>
      <div class="mt-2.5 space-y-2 text-[0.92rem] leading-relaxed text-ink">
        <p>
          Demuestra que la gaussiana isotrópica minimiza el error esperado sobre tareas desconocidas y entrena de forma estable en más de 60 arquitecturas (ResNets, ViTs, ConvNets) hasta un ViT-g de 1.800 millones de parámetros, alcanzando 79 % en evaluación lineal de ImageNet-1K con ViT-H/14. Además, su pérdida de entrenamiento correlaciona estrechamente con la calidad final (94,5 % de correlación de Spearman en uno de sus análisis) y en su ablación incluso sobra el predictor.
        </p>
        <p class="text-muted">
          <b>Matiz importante:</b> en el paper original, LeJEPA entrena sobre vistas recortadas (globales y locales al estilo DINO) y no mediante máscaras de bloques como I-JEPA.
        </p>
      </div>
    </article>

    <article class="border border-line border-t-2 border-t-pred bg-surface p-4">
      <h3 class="font-display text-[1.05rem] font-bold text-ink">
        S-JEPA: A Stochastic Latent Variable Generalization of Joint-Embedding Predictive Architectures
      </h3>
      <p class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.74rem] text-muted">
        <span class="rounded-[3px] bg-pred-soft px-1.5 py-0.5 font-semibold text-pred">Nuevo 2026 · 9 nov 2026</span>
        <span>Giakoumoglou, Giakoumoglou &amp; Stathaki (Imperial College London, CERTH)</span>
        <span aria-hidden="true">·</span>
        <a href="https://arxiv.org/abs/2611.09302" target="_blank" rel="noopener" class="inline-flex items-center gap-1">
          <span>arXiv:2611.09302</span>
          <Icon name="external" size={12} />
        </a>
        <span aria-hidden="true">·</span>
        <span>sin código público enlazado</span>
      </p>
      <div class="mt-2.5 space-y-2 text-[0.92rem] leading-relaxed text-ink">
        <p>
          En ImageNet (600 épocas), la sonda lineal sube de 72,9 a 73,5 con ViT-B/16 y de 77,5 a 78,3 con ViT-L/16 (LeJEPA reporta 77,1 con ViT-L/16 bajo otro calendario de 100 épocas). Destaca en tareas estructurales como contar objetos en CLEVR (pasa de 85,6 a 89,4), aunque I-JEPA sigue por delante en iNat2018 (48,4 frente a 44,3). Con 50 muestras de <code>z</code> por imagen obtiene mapas de incertidumbre por parche (siempre cero en I-JEPA).
        </p>
        <p class="text-muted">
          <b>Límites reconocidos por los autores:</b> los resultados principales provienen de una sola corrida; hay un único <code>z</code> por imagen y no uno por zona oculta; las predicciones salen inicialmente poco dispersas y requieren recalibración; la correlación entre incertidumbre y error dentro de una imagen es débil (<code>ρ = 0,16</code>); y para visualizar imágenes entrenan aparte un decodificador de difusión (protocolo RCDM) que no forma parte de S-JEPA.
        </p>
      </div>
    </article>
  {/snippet}
</ModuleShell>
