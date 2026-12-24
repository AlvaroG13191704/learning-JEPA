<script lang="ts">
  import ModuleShell from '../lib/ModuleShell.svelte';
  import Chips from '../lib/Chips.svelte';
  import Icon from '../lib/Icon.svelte';
  import { atlas } from '../lib/store.svelte';
  import type { CheckOption } from '../lib/MicroCheck.svelte';
  import VjepaDemo from '../demos/VjepaDemo.svelte';
  import AjepaDemo from '../demos/AjepaDemo.svelte';
  import CjepaDemo from '../demos/CjepaDemo.svelte';
  import IjepaDemo from '../demos/IjepaDemo.svelte';

  type ModalityLab = 'vjepa' | 'ajepa' | 'cjepa' | 'ijepa';
  let lab = $state<ModalityLab>('vjepa');

  const LABS: { value: ModalityLab; label: string }[] = [
    { value: 'vjepa', label: 'Video: tubos 3D (V-JEPA)' },
    { value: 'ajepa', label: 'Audio: franjas (A-JEPA)' },
    { value: 'cjepa', label: 'Objetos causales (C-JEPA 2026)' },
    { value: 'ijepa', label: 'Imagen: bloques 2D (I-JEPA)' },
  ];

  const checkOptions: CheckOption[] = [
    {
      id: 'resolution',
      label: 'Para reducir la resolución espacial del video antes de entrar al Vision Transformer.',
      correct: false,
      feedback: 'La resolución espacial la definen los tubelets; la máscara en tubo decide qué regiones se ocultan, no el tamaño de entrada.',
    },
    {
      id: 'copy',
      label: 'Porque dos fotogramas consecutivos son casi idénticos y, sin tubos continuos, la red copiaría el parche desde el fotograma vecino sin aprender dinámica.',
      correct: true,
      feedback: 'Correcto. Tapar la misma región en todos los fotogramas cierra el atajo de copia temporal y obliga a modelar el movimiento y las interacciones.',
    },
    {
      id: 'l1',
      label: 'Porque la pérdida L1 solo está definida sobre bloques tridimensionales completos.',
      correct: false,
      feedback: 'La norma L1 puede calcularse sobre cualquier conjunto de tokens; la forma en tubo responde a la redundancia del video, no a la función de pérdida.',
    },
  ];
</script>

<ModuleShell
  moduleId="modalidades"
  titleBefore="¿Cómo cambia la "
  titleAccent="máscara"
  titleAfter=" en cada modalidad?"
  lead="La receta JEPA apenas cambia entre imágenes, audio, video y escenas con objetos. Lo que cambia es la geometría de lo oculto: la máscara codifica la física de cada dominio y bloquea sus atajos."
  checkQuestion="¿Por qué V-JEPA oculta tubos 3D a lo largo de todos los fotogramas en vez de parches independientes en cada instante?"
  {checkOptions}
>
  {#snippet experiment()}
    <div class="mb-3 [&_.controls]:mt-0">
      <Chips bind:value={lab} options={LABS} label="Seleccionar modalidad del Módulo 03" />
    </div>

    {#if lab === 'vjepa'}
      <VjepaDemo />
    {:else if lab === 'ajepa'}
      <AjepaDemo />
    {:else if lab === 'cjepa'}
      <CjepaDemo />
    {:else}
      <IjepaDemo />
    {/if}
  {/snippet}

  {#snippet intuition()}
    <p>
      Cambiar de imágenes a sonido o video podría parecer motivo para rediseñar toda la red, pero la familia JEPA conserva el mismo núcleo (encoder de contexto, encoder objetivo por EMA y predictor). La verdadera palanca de diseño es <b>qué forma tiene la máscara</b>, porque cada modalidad ofrece atajos triviales distintos.
    </p>
    <p>
      En <b>A-JEPA</b>, un audio convertido en espectrograma tiene ejes asimétricos: el tiempo en horizontal y la frecuencia en vertical. Ocultar franjas completas de tiempo o de frecuencia —introducidas gradualmente mediante un currículo— obliga a inferir continuidad acústica y estructura armónica. En <b>V-JEPA</b>, dos fotogramas consecutivos casi se solapan: si ocultaras un parche solo en un fotograma, la red lo copiaría del siguiente. Por eso tapa alrededor del <b>90 % del video en tubos 3D</b> continuos y demuestra su calidad evaluando el encoder congelado con una sonda atentiva.
    </p>
    <p>
      En 2026, <b>Causal-JEPA (C-JEPA)</b> dio un salto más allá de las rejillas geométricas al enmascarar <b>objetos completos en el espacio latente</b>. Al obligar al predictor a deducir qué ocurre con un objeto oculto a partir de los demás cuerpos visibles, mejora en un <b>+20 %</b> el razonamiento contrafactual en video (VQA) y habilita planificación empleando aproximadamente el <b>1 %</b> de las características latentes frente a modelos del mundo basados en parches.
    </p>
  {/snippet}

  {#snippet summary()}
    <ol class="key-list">
      <li><span><b>Misma arquitectura, distinta máscara:</b> la forma de lo que se oculta refleja la física del dominio y cierra atajos triviales.</span></li>
      <li><span><b>Franjas y tubos 3D:</b> A-JEPA separa tiempo y frecuencia con currículo; V-JEPA oculta ~90 % en tubos continuos con pérdida L1 y evaluación congelada.</span></li>
      <li><span><b>De parches a objetos (C-JEPA, 2026):</b> enmascarar entidades completas impulsa el razonamiento contrafactual (+20 %) usando ~1 % de rasgos latentes.</span></li>
    </ol>
  {/snippet}

  {#snippet extra()}
    <div class="border border-line border-t-2 border-t-tgt bg-surface p-4">
      <h3 class="font-display text-[1.04rem] font-bold text-ink">Nota comparativa: MC-JEPA (movimiento y contenido, 2023)</h3>
      <p class="mt-1 font-mono text-[0.74rem] text-muted">
        Bardes, Ponce &amp; LeCun · jul 2023 · arXiv:2307.12698
      </p>
      <p class="mt-2 max-w-[65ch] text-[0.92rem] leading-relaxed text-muted">
        Antes de consolidar los Vision Transformers con tubos 3D en V-JEPA, <b>MC-JEPA</b> exploró una rama paralela con ConvNeXt-T: entrenó flujo óptico piramidal en video y contenido con VICReg en imágenes sobre un mismo encoder. Mantenemos su ficha y simulación en el cajón lateral para conservar el hilo conceptual limpio.
      </p>
      <button
        type="button"
        onclick={() => atlas.openReference('mc-jepa')}
        class="chip mt-3"
      >
        <Icon name="archive" size={14} />
        <span>Abrir nota y demo de MC-JEPA</span>
      </button>
    </div>
  {/snippet}

  {#snippet math()}
    <div class="overflow-x-auto border border-line border-t-2 border-t-line-strong bg-surface">
      <table class="w-full min-w-[620px] border-collapse text-[0.88rem]">
        <thead>
          <tr class="border-b border-line bg-rail font-mono text-[0.72rem] tracking-[.06em] text-muted uppercase">
            <th class="px-3.5 py-2.5 text-left font-semibold">Modalidad</th>
            <th class="px-3.5 py-2.5 text-left font-semibold">Unidad y máscara</th>
            <th class="px-3.5 py-2.5 text-left font-semibold">Atajo bloqueado</th>
            <th class="px-3.5 py-2.5 text-left font-semibold">Pérdida y detalle</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-line">
          <tr>
            <td class="px-3.5 py-3 align-top font-bold text-ink">Imagen · I-JEPA</td>
            <td class="px-3.5 py-3 align-top text-muted">Parches 2D; 4 bloques objetivo (15–20 %) + contexto (85–100 %).</td>
            <td class="px-3.5 py-3 align-top text-muted">Interpolación de texturas locales.</td>
            <td class="px-3.5 py-3 align-top text-muted">L2 parche a parche; encoder EMA ve la imagen completa.</td>
          </tr>
          <tr>
            <td class="px-3.5 py-3 align-top font-bold text-ink">Audio · A-JEPA</td>
            <td class="px-3.5 py-3 align-top text-muted">Espectrograma; franjas de tiempo y frecuencia con currículo.</td>
            <td class="px-3.5 py-3 align-top text-muted">Asimetría entre eje temporal y eje armónico.</td>
            <td class="px-3.5 py-3 align-top text-muted">L2; probabilidad de máscara difícil sube de 0 a 1.</td>
          </tr>
          <tr>
            <td class="px-3.5 py-3 align-top font-bold text-ink">Video · V-JEPA</td>
            <td class="px-3.5 py-3 align-top text-muted">Tubelets (2×16×16); tubos multi-bloque (~90 % oculto).</td>
            <td class="px-3.5 py-3 align-top text-muted">Copiar la región desde fotogramas adyacentes.</td>
            <td class="px-3.5 py-3 align-top text-muted">L1 con <i>stop-gradient</i>; sonda atentiva congelada.</td>
          </tr>
          <tr>
            <td class="px-3.5 py-3 align-top font-bold text-ink">Objetos · C-JEPA (2026)</td>
            <td class="px-3.5 py-3 align-top text-muted">Representaciones de objetos; enmascarado latente por entidad.</td>
            <td class="px-3.5 py-3 align-top text-muted">Correlaciones espurias de fondo y redundancia de parches.</td>
            <td class="px-3.5 py-3 align-top text-muted">Predicción latente de objetos; intervención contrafactual.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="eq-block">
      <h3 class="font-display text-[1.02rem] font-bold text-ink">Currículo de máscara en A-JEPA</h3>
      <div class="eq mt-2">p ~ Bernoulli(f(s)), &nbsp;&nbsp;f(s) = mín(1, √( s·(1 − c₀²)/S + c₀² )), &nbsp;&nbsp;c₀ = 0.01</div>
      <p class="eq-note">
        <code>s</code> es el paso de entrenamiento y <code>S</code> el total. Cuando <code>p = 1</code> se aplica máscara consciente de tiempo-frecuencia; cuando <code>p = 0</code>, bloques aleatorios como en I-JEPA. La pérdida sigue siendo L2 promedio entre rasgos predichos y objetivo.
      </p>
    </div>

    <div class="eq-block">
      <h3 class="font-display text-[1.02rem] font-bold text-ink">Pérdida L1 en tubos 3D de V-JEPA</h3>
      <div class="eq mt-2">L<sub>V-JEPA</sub> = ‖ Pred(<span class="k-ctx">visible</span>) − sg(Enc<sub>EMA</sub>(video))<sub><span class="k-tgt">tubos</span></sub> ‖₁</div>
      <p class="eq-note">
        V-JEPA sustituye L2 por error absoluto (L1). Su máscara multi-bloque combina rango corto (unión de 8 bloques del 15 %) y rango largo (unión de 2 bloques del 70 %), repetidos en todos los fotogramas (~10 % de contexto visible). En su ablación, tapar el 90 % de tubos <i>al azar</i> produce rasgos pobres: hacen falta bloques grandes y continuos.
      </p>
    </div>

    <div class="eq-block">
      <h3 class="font-display text-[1.02rem] font-bold text-ink">Enmascarado latente a nivel de objeto (C-JEPA)</h3>
      <div class="eq mt-2">L<sub>C-JEPA</sub> = Σ<sub>o ∈ M</sub> ‖ Pred(&#123;z<sub>k</sub>&#125;<sub>k ∉ M</sub>, pos<sub>o</sub>) − sg(z<sub>o</sub>) ‖</div>
      <p class="eq-note">
        En lugar de operar sobre cientos de parches de fondo, la máscara <code>M</code> oculta los vectores latentes de objetos completos para inducir dependencias causales entre cuerpos en movimiento.
      </p>
    </div>
  {/snippet}

  {#snippet papers()}
    <article class="border border-line border-t-2 border-t-line-strong bg-surface p-4">
      <h3 class="font-display text-[1.05rem] font-bold text-ink">
        A-JEPA: Joint-Embedding Predictive Architecture Can Listen
      </h3>
      <p class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.74rem] text-muted">
        <span class="rounded-[3px] bg-ctx-soft px-1.5 py-0.5 font-semibold text-ctx">Audio · 2023/2024</span>
        <span>Fei, Fan &amp; Huang</span>
        <span aria-hidden="true">·</span>
        <a href="https://arxiv.org/abs/2311.15830" target="_blank" rel="noopener" class="inline-flex items-center gap-1">
          <span>arXiv:2311.15830</span>
          <Icon name="external" size={12} />
        </a>
      </p>
      <p class="mt-2.5 text-[0.92rem] leading-relaxed text-ink">
        Con un ViT-B pre-entrenado únicamente en AudioSet, reporta 48,6 mAP en AudioSet-2M, 38,4 mAP en AudioSet-20K y 96,3 % en ESC-50, superando a Audio-MAE. En el ajuste fino propone un enmascarado regularizado que excluye una fracción de tokens del cálculo de pesos de atención en cada capa, en lugar de poner a cero regiones de entrada como SpecAugment.
      </p>
    </article>

    <article class="border border-line border-t-2 border-t-line-strong bg-surface p-4">
      <h3 class="font-display text-[1.05rem] font-bold text-ink">
        V-JEPA: Revisiting Feature Prediction for Learning Visual Representations from Video
      </h3>
      <p class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.74rem] text-muted">
        <span class="rounded-[3px] bg-ctx-soft px-1.5 py-0.5 font-semibold text-ctx">Video · 2024</span>
        <span>Bardes et al. (Meta AI)</span>
        <span aria-hidden="true">·</span>
        <a href="https://arxiv.org/abs/2404.08471" target="_blank" rel="noopener" class="inline-flex items-center gap-1">
          <span>arXiv:2404.08471</span>
          <Icon name="external" size={12} />
        </a>
      </p>
      <p class="mt-2.5 text-[0.92rem] leading-relaxed text-ink">
        Entrenado en VideoMix2M (~2 millones de videos sin texto ni etiquetas) divididos en <i>tubelets</i> de 2 fotogramas × 16 × 16 píxeles. Evaluado con el encoder congelado más una sonda atentiva (una capa de atención con un token de consulta aprendible), su ViT-H/16 a 384 px logra 81,9 % en Kinetics-400, 72,2 % en Something-Something v2 y 77,9 % en ImageNet-1K.
      </p>
    </article>

    <article class="border border-line border-t-2 border-t-pred bg-surface p-4">
      <h3 class="font-display text-[1.05rem] font-bold text-ink">
        Causal-JEPA (C-JEPA): Object-Level Latent Masking for World Models
      </h3>
      <p class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.74rem] text-muted">
        <span class="rounded-[3px] bg-pred-soft px-1.5 py-0.5 font-semibold text-pred">Nuevo 2026 · ICML 2026</span>
        <span>feb 2026</span>
        <span aria-hidden="true">·</span>
        <a href="https://arxiv.org/abs/2602.11389" target="_blank" rel="noopener" class="inline-flex items-center gap-1">
          <span>arXiv:2602.11389</span>
          <Icon name="external" size={12} />
        </a>
      </p>
      <p class="mt-2.5 text-[0.92rem] leading-relaxed text-ink">
        Extiende la predicción latente al nivel de objetos individuales en vez de parches uniformes. Logra un +20 % en preguntas contrafactuales de VQA sobre video y permite planificar con alrededor del 1 % de las características latentes que requieren los modelos del mundo basados en parches.
      </p>
    </article>

    <article class="border border-line border-t-2 border-t-tgt bg-surface p-4">
      <h3 class="font-display text-[1.05rem] font-bold text-ink">
        MC-JEPA: Motion and Content Features
      </h3>
      <p class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.74rem] text-muted">
        <span class="rounded-[3px] bg-tgt-soft px-1.5 py-0.5 font-semibold text-tgt">Nota lateral · 2023</span>
        <span>Bardes, Ponce &amp; LeCun</span>
        <span aria-hidden="true">·</span>
        <a href="https://arxiv.org/abs/2307.12698" target="_blank" rel="noopener" class="inline-flex items-center gap-1">
          <span>arXiv:2307.12698</span>
          <Icon name="external" size={12} />
        </a>
      </p>
      <p class="mt-2.5 text-[0.92rem] leading-relaxed text-muted">
        Combina estimación de flujo óptico piramidal (basada en PWC-Net, con suavidad, consistencia de ciclo y regularización varianza-covarianza) en video con VICReg sobre imágenes compartiendo un ConvNeXt-T.
      </p>
      <button type="button" onclick={() => atlas.openReference('mc-jepa')} class="chip mt-3">
        <Icon name="archive" size={14} />
        <span>Ver demo de MC-JEPA en el cajón lateral</span>
      </button>
    </article>
  {/snippet}
</ModuleShell>
