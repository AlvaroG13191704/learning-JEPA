<script lang="ts">
  import ModuleShell from '../lib/ModuleShell.svelte';
  import Chips from '../lib/Chips.svelte';
  import Icon from '../lib/Icon.svelte';
  import { atlas } from '../lib/store.svelte';
  import type { CheckOption } from '../lib/MicroCheck.svelte';
  import HeroDemo from '../demos/HeroDemo.svelte';
  import CompareDiagram from '../demos/CompareDiagram.svelte';
  import IjepaDemo from '../demos/IjepaDemo.svelte';
  import PipelineDemo from '../demos/PipelineDemo.svelte';

  type CoreLab = 'hero' | 'compare' | 'ijepa' | 'pipeline';
  let lab = $state<CoreLab>('hero');

  const LABS: { value: CoreLab; label: string }[] = [
    { value: 'hero', label: '1. Píxeles vs. significado' },
    { value: 'compare', label: '2. Generativo vs. JEPA' },
    { value: 'ijepa', label: '3. Máscara multi-bloque I-JEPA' },
    { value: 'pipeline', label: '4. Por dentro paso a paso' },
  ];

  const checkOptions: CheckOption[] = [
    {
      id: 'speed',
      label: 'Para procesar menos tokens en la GPU y acelerar cada iteración.',
      correct: false,
      feedback: 'Ocultar regiones ahorra cómputo, pero el motivo decisivo es semántico: con parches diminutos bastaría interpolar el color vecino sin comprender la escena.',
    },
    {
      id: 'semantics',
      label: 'Porque los bloques grandes impiden copiar texturas vecinas y obligan a inferir partes de objetos.',
      correct: true,
      feedback: 'Correcto. Al tapar bloques amplios (15–20 % de la imagen), la interpolación local falla y el predictor necesita representar estructuras de alto nivel.',
    },
    {
      id: 'pos',
      label: 'Porque el predictor no admite embeddings posicionales en parches pequeños.',
      correct: false,
      feedback: 'El predictor recibe un embedding posicional por cada parche objetivo sin importar el tamaño del bloque; la razón es la calidad de la señal de aprendizaje.',
    },
  ];
</script>

<ModuleShell
  moduleId="nucleo"
  titleBefore="¿Por qué predecir "
  titleAccent="significado"
  titleAfter=" en vez de píxeles?"
  lead="JEPA enseña a una red a comprender escenas sin etiquetas: oculta partes del dato y predice su representación abstracta, descartando el ruido impredecible de los píxeles."
  checkQuestion="¿Por qué I-JEPA oculta cuatro bloques grandes (15–20 %) en lugar de parches aislados?"
  {checkOptions}
>
  {#snippet experiment()}
    <div class="mb-3 [&_.controls]:mt-0">
      <Chips bind:value={lab} options={LABS} label="Seleccionar simulación del Módulo 01" />
    </div>

    {#if lab === 'hero'}
      <HeroDemo />
    {:else if lab === 'compare'}
      <CompareDiagram />
    {:else if lab === 'ijepa'}
      <IjepaDemo />
    {:else}
      <PipelineDemo />
    {/if}
  {/snippet}

  {#snippet intuition()}
    <p>
      Imagina que observas la mitad izquierda de una fotografía: un perro corriendo por un parque. Si te piden dibujar la mitad derecha píxel por píxel, fallarás en detalles imposibles de adivinar, como la forma exacta de cada hoja o de cada nube. Pero si te preguntan <i>qué</i> hay a la derecha, responderás sin dudar que habrá césped y probablemente el resto del cuerpo. <b>JEPA</b> (<i>Joint-Embedding Predictive Architecture</i>) entrena una red para responder esa segunda pregunta: medir el error en el espacio de representaciones y no en el de los píxeles.
    </p>
    <p>
      Toda la familia se apoya en tres piezas. El <span class="k-ctx">encoder de contexto</span> resume únicamente la parte visible. El <span class="k-tgt">encoder objetivo</span> resume la parte oculta sin recibir gradientes, actualizado como media móvil exponencial (EMA) del primero. El <span class="k-pred">predictor liviano</span> toma el resumen del contexto más las posiciones de las zonas tapadas y estima los vectores objetivo correspondientes.
    </p>
    <p>
      En <b>I-JEPA</b>, la imagen se divide en una cuadrícula de parches (por ejemplo, 14×14 para 224 píxeles con parches de 16). Se eligen cuatro bloques <span class="k-tgt">objetivo</span> grandes (15–20 % de la imagen cada uno) y un bloque de <span class="k-ctx">contexto</span> amplio (85–100 %, al que se le restan los parches solapados). Así la red aprende semántica de objetos sin recurrir a aumentos manuales de color ni recortes heurísticos. En la pestaña <b>4. Por dentro paso a paso</b> puedes seguir una iteración completa —ocho líneas de código y las tres redes en orden— y pulsar <b>Romperlo</b> para comprobar cómo colapsa la pérdida hacia cero al desactivar <i>stop-gradient</i> y EMA.
    </p>
  {/snippet}

  {#snippet summary()}
    <ol class="key-list">
      <li><span><b>Sin decoder de píxeles:</b> la pérdida compara vectores latentes predichos contra vectores objetivo, evitando gastar capacidad en detalles impredecibles.</span></li>
      <li><span><b>Tres piezas asimétricas:</b> encoder de contexto, encoder objetivo por EMA (sin gradientes) y predictor estrecho guiado por posiciones.</span></li>
      <li><span><b>Máscara multi-bloque sin aumentos:</b> predecir cuatro bloques amplios (15–20 %) desde un contexto grande (85–100 %) fuerza representaciones semánticas.</span></li>
    </ol>
  {/snippet}

  {#snippet math()}
    <div class="eq-block">
      <h3 class="font-display text-[1.02rem] font-bold text-ink">Formulación mínima de I-JEPA</h3>
      <div class="eq mt-2">s<sub>x</sub> = f<sub>θ</sub>(x) &nbsp;&nbsp;·&nbsp;&nbsp; s<sub>y</sub> = sg(f<sub>θ̄</sub>(y))</div>
      <div class="eq">ŝ<sub>j</sub> = g<sub>φ</sub>(s<sub>x</sub>, pos<sub>j</sub>)</div>
      <div class="eq">L = (1/4) Σ<sub>i=1..4</sub> Σ<sub>j ∈ bloque i</sub> ‖ g<sub>φ</sub>(s<sub>x</sub>, pos<sub>j</sub>) − s<sub>j</sub> ‖₂²</div>
      <div class="eq">EMA: θ̄ ← τ·θ̄ + (1 − τ)·θ &nbsp;&nbsp;(τ: 0.996 → 1 lineal)</div>
      <p class="eq-note">
        El <span class="k-ctx">encoder de contexto f<sub>θ</sub></span> solo procesa los parches visibles <span class="k-ctx">x</span>. El <span class="k-tgt">encoder objetivo f<sub>θ̄</sub></span> procesa la imagen completa y de su salida se extraen los parches <span class="k-tgt">s<sub>j</sub></span> bajo <i>stop-gradient</i> (<code>sg</code>). El <span class="k-pred">predictor g<sub>φ</sub></span> recibe <span class="k-ctx">s<sub>x</sub></span> junto con tokens de máscara sumados al embedding posicional <code>pos<sub>j</sub></code> y minimiza la distancia L2 promedio sobre los 4 bloques objetivo.
      </p>
    </div>

    <div class="border border-line border-t-2 border-t-ctx bg-surface p-4 text-[0.92rem] leading-relaxed text-muted">
      <h3 class="font-display text-[1rem] font-bold text-ink">Detalles clave de implementación</h3>
      <p class="mt-2">
        El <span class="k-tgt">encoder objetivo</span> ve la <b>imagen completa</b> dentro de <code>torch.no_grad()</code> antes de recortar los parches objetivo de su salida, y sus pesos quedan fuera del optimizador (la EMA se aplica a mano tras <code>opt.step()</code>). Si solo viera el recorte oculto aislado, cada parche perdería el contexto global de la escena y su representación sería mucho menos semántica.
      </p>
      <div class="mt-3.5 flex flex-wrap items-center gap-3 border-t border-line pt-3">
        <span class="text-[0.86rem] text-muted">¿Necesitas repasar normas L1/L2, gradientes, ViT o familias SSL?</span>
        <button
          type="button"
          onclick={() => atlas.goTo({ view: 'foundations' })}
          class="chip py-1.5 text-[0.82rem]"
        >
          <Icon name="layers" size={14} />
          <span>Abrir Caja de Fundamentos (F1–F8)</span>
        </button>
      </div>
    </div>
  {/snippet}

  {#snippet papers()}
    <article class="border border-line border-t-2 border-t-line-strong bg-surface p-4">
      <h3 class="font-display text-[1.08rem] font-bold text-ink">
        I-JEPA: Self-Supervised Learning from Images with a Joint-Embedding Predictive Architecture
      </h3>
      <p class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.74rem] text-muted">
        <span class="rounded-[3px] bg-ctx-soft px-1.5 py-0.5 font-semibold text-ctx">Fuente primaria · 2023</span>
        <span>Assran, Duval, Misra, Bojanowski, Vincent, Rabbat, LeCun &amp; Ballas (Meta AI · CVPR 2023)</span>
        <span aria-hidden="true">·</span>
        <a
          href="https://arxiv.org/abs/2301.08243"
          target="_blank"
          rel="noopener"
          class="inline-flex items-center gap-1"
        >
          <span>arXiv:2301.08243</span>
          <Icon name="external" size={12} />
        </a>
      </p>
      <div class="mt-3 space-y-2.5 text-[0.92rem] leading-relaxed text-ink">
        <p>
          El predictor es un Vision Transformer más estrecho que el encoder. Recibe los tokens del contexto más un token de máscara compartido por cada posición objetivo (sumado a su embedding posicional) y se ejecuta una vez por cada uno de los cuatro bloques objetivo.
        </p>
        <p>
          Frente a MAE (que reconstruye píxeles), I-JEPA obtiene mejores resultados en evaluación lineal con encoder congelado porque no dedica capacidad a memorizar texturas de baja frecuencia. Según el paper, un ViT-Huge/14 se entrena en ImageNet en menos de 72 horas con 16 GPUs A100, con un coste computacional muy inferior al de métodos comparables.
        </p>
        <p class="text-muted">
          <b>Puente al Módulo 02:</b> comparar representaciones introduce una trampa evidente. Si la red devuelve el mismo vector constante para cualquier imagen, la pérdida cae a cero sin aprender nada. Ese problema es el <b>colapso</b>, y resolverlo define la evolución de toda la familia JEPA.
        </p>
        <div class="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-3 text-[0.86rem] text-muted">
          <span class="font-semibold text-ink">Código de referencia:</span>
          <a
            href="https://github.com/facebookresearch/ijepa"
            target="_blank"
            rel="noopener"
            class="inline-flex items-center gap-1 font-mono text-[0.8rem]"
          >
            <span>facebookresearch/ijepa</span>
            <Icon name="external" size={12} />
          </a>
          <a
            href="https://github.com/facebookresearch/eb_jepa"
            target="_blank"
            rel="noopener"
            class="inline-flex items-center gap-1 font-mono text-[0.8rem]"
          >
            <span>facebookresearch/eb_jepa</span>
            <Icon name="external" size={12} />
          </a>
          <span class="text-[0.82rem]">(ejemplos didácticos de imagen, video y planificación)</span>
        </div>
      </div>
    </article>
  {/snippet}
</ModuleShell>
