<script lang="ts">
  import Chapter from '../lib/Chapter.svelte';
  import Chips from '../lib/Chips.svelte';

  type Piece = 'A' | 'B' | 'C' | 'D';
  const pieces: { k: Piece; name: string; q: string; why: string }[] = [
    { k: 'A', name: 'No colapsar', q: '¿Cómo evito que la red dé el mismo vector para todo?',
      why: 'Si solo pides "predice la representación del otro", la salida más fácil es una constante. Toda la familia necesita un freno: un maestro lento (EMA), reglas de dispersión (VICReg) o una forma ideal de la nube (SIGReg).' },
    { k: 'B', name: 'Qué guardar y qué ignorar', q: '¿Qué información debe tener la representación?',
      why: 'Predecir píxeles obliga a gastar capacidad en detalles impredecibles. Predecir en abstracto obliga a decidir qué es "lo importante": el significado, el movimiento, el ritmo del audio, lo que la acción controla.' },
    { k: 'C', name: 'Varios futuros posibles', q: '¿Qué hago cuando lo oculto tiene más de una respuesta?',
      why: 'Una sola predicción con pérdida L2 apunta al promedio. LeCun propuso una variable latente z para lo que el contexto no permite saber. S-JEPA y los contrafácticos la retoman en 2026.' },
    { k: 'D', name: 'De predecir a actuar', q: '¿Cómo uso la predicción para decidir qué hacer?',
      why: 'Un modelo del mundo vale por lo que permite planificar. Aquí aparecen problemas nuevos: el planificador explota errores, se atasca o no ve lejos.' },
  ];
  // 2 = tema central del paper, 1 = lo toca de lado
  const rows: { id: string; n: string; name: string; year: string; m: Partial<Record<Piece, 1 | 2>> }[] = [
    { id: 'p0', n: '0', name: 'BYOL y VICReg', year: '2020–21', m: { A: 2 } },
    { id: 'p1', n: '1', name: 'LeCun: el plano', year: '2022', m: { A: 1, B: 2, C: 2, D: 2 } },
    { id: 'p2', n: '2', name: 'I-JEPA', year: '2023', m: { A: 2, B: 2 } },
    { id: 'p3', n: '3', name: 'MC-JEPA', year: '2023', m: { A: 1, B: 2 } },
    { id: 'p4', n: '4', name: 'A-JEPA', year: '2023', m: { B: 2 } },
    { id: 'p5', n: '5', name: 'V-JEPA', year: '2024', m: { A: 1, B: 2 } },
    { id: 'p6', n: '6', name: 'V-JEPA 2', year: '2025', m: { B: 1, D: 2 } },
    { id: 'p7', n: '7', name: 'LLM-JEPA', year: '2025', m: { B: 2 } },
    { id: 'p8', n: '8', name: 'LeJEPA', year: '2025', m: { A: 2 } },
    { id: 'p9', n: '9', name: 'Hipótesis platónica', year: '2026', m: { B: 2 } },
    { id: 'p10', n: '10', name: 'Contrafácticos', year: '2026', m: { C: 2, D: 2 } },
    { id: 'p11', n: '11', name: 'S-JEPA', year: '2026', m: { A: 1, C: 2 } },
    { id: 'p12', n: '12', name: 'Atascados', year: '2026', m: { D: 2 } },
    { id: 'p13', n: '13', name: 'Saltos cortos', year: '2026', m: { D: 2 } },
    { id: 'lecturas', n: '+10', name: 'Lecturas nov–dic', year: '2026', m: { B: 1, C: 1, D: 2 } },
  ];
  let sel = $state<Piece>('D');
  const cur = $derived(pieces.find((p) => p.k === sel)!);
  const dot = (v: 1 | 2 | undefined) => (v === 2 ? '●' : v === 1 ? '○' : '');
</script>

<Chapter id="convergencia" year="Síntesis" meta={['los 14 capítulos + 10 lecturas', 'lectura propia, no de un paper']} title="El problema al que todos convergen">
  {#snippet oneliner()}Todos los papers persiguen la meta que LeCun dibujó en 2022: <b>un modelo del mundo que prediga en abstracto lo que importa, para decidir qué hacer</b>.{/snippet}
  {#snippet story()}
    <p>La pregunta de fondo es una sola. ¿Cómo aprende una máquina, sin etiquetas, a anticipar las consecuencias de lo que ve y de lo que hace? JEPA da una respuesta: predecir en el espacio de representaciones, no en píxeles.</p>
    <p>Pero esa respuesta abre cuatro problemas. Cada paper de esta guía ataca uno o varios. Elige una pieza para ver qué papers la trabajan.</p>
  {/snippet}
  {#snippet after()}
    <div class="mt-4 flex flex-wrap items-center gap-2">
      <Chips label="Pieza del problema" bind:value={sel} options={pieces.map((p) => ({ value: p.k, label: p.k + ' · ' + p.name }))} />
    </div>
    <div class="mt-3 max-w-[66ch] rounded-[10px] border border-line bg-surface px-4 py-3">
      <div class="font-display font-bold">{cur.q}</div>
      <p class="mt-1 text-[.97rem]">{cur.why}</p>
    </div>
    <div class="mt-4 max-w-[900px] overflow-x-auto">
      <table class="w-full border-collapse text-[.93rem]">
        <thead>
          <tr class="font-mono text-[.72rem] tracking-[.06em] text-muted uppercase">
            <th class="border-b border-line px-2 py-2 text-left font-normal">#</th>
            <th class="border-b border-line px-2 py-2 text-left font-normal">Paper</th>
            <th class="border-b border-line px-2 py-2 text-left font-normal">Año</th>
            {#each pieces as p}<th class="border-b border-line px-2 py-2 text-center font-normal {sel === p.k ? 'text-pred' : ''}">{p.k}</th>{/each}
          </tr>
        </thead>
        <tbody>
          {#each rows as r}
            <tr class={r.m[sel] ? '' : 'opacity-40'}>
              <td class="border-b border-line px-2 py-1.5 font-mono text-muted">{r.n}</td>
              <td class="border-b border-line px-2 py-1.5"><a href="#{r.id}">{r.name}</a></td>
              <td class="border-b border-line px-2 py-1.5 font-mono text-[.8rem] text-muted">{r.year}</td>
              {#each pieces as p}<td class="border-b border-line px-2 py-1.5 text-center {sel === p.k ? 'font-bold text-pred' : 'text-muted'}">{dot(r.m[p.k])}</td>{/each}
            </tr>
          {/each}
        </tbody>
      </table>
      <p class="mt-2 font-mono text-[.72rem] text-muted">● tema central del paper · ○ lo toca de lado</p>
    </div>

    <h3 class="mt-8 font-display text-[1.3rem] font-bold">La frontera se movió</h3>
    <p>Mira la tabla de arriba abajo. De 2020 a 2025 casi todo es A y B: aprender una buena representación sin que colapse. En 2026 casi todo es C y D: usarla para actuar en un mundo incierto. Con LeJEPA, la pieza A ya tiene una respuesta con teoría detrás.</p>

    <h3 class="mt-8 font-display text-[1.3rem] font-bold">Lo que dicen juntos los papers de 2026</h3>
    <p>Llegan por caminos distintos a la misma conclusión: <b>predecir bien no basta para actuar bien</b>.</p>
    <ul class="my-3 grid max-w-[66ch] list-disc gap-1.5 pl-5">
      <li><a href="#p10">Contrafácticos</a>: datos de lo que sí pasó no responden "¿y si hubiera actuado distinto?" sin supuestos extra.</li>
      <li><a href="#p12">Atascados</a>: el modelo cree que avanza cuando el robot está quieto, y el planificador repite el error.</li>
      <li><a href="#p13">Saltos cortos</a>: si miras lejos, el planificador explota los errores del modelo. Si miras cerca, no llegas.</li>
      <li><a href="#lecturas">CALI</a>: ignorar la apariencia no basta. Hay que guardar lo que tu acción controla.</li>
      <li><a href="#lecturas">JudgeJEPA</a>: la pérdida trata igual todo el futuro, pero solo una parte decide el resultado.</li>
      <li><a href="#lecturas">ActWorld-JEPA</a>: que una predicción sea coherente no dice qué plan es mejor.</li>
    </ul>
    <p>Todos señalan la misma grieta. El modelo se entrena para <b>predecir el siguiente estado</b>. Pero se usa para <b>elegir acciones a muchos pasos</b>. Son dos objetivos distintos, y los errores pequeños del primero se vuelven grandes en el segundo.</p>

    <h3 class="mt-8 font-display text-[1.3rem] font-bold">Tres formas de cerrar la grieta</h3>
    <ol class="my-3 grid max-w-[66ch] list-decimal gap-1.5 pl-5">
      <li><b>Corregir durante el uso, sin reentrenar.</b> Reutilizar el residuo observado (contrafácticos, memoria de Unstick) o romper el bucle con reinicios.</li>
      <li><b>Planificar por niveles.</b> Un nivel decide el rumbo grueso y otro el paso cercano (Saltos cortos, Mid-JEPA). Es el H-JEPA que LeCun propuso en 2022 y que aún no tiene una versión aprendida de punta a punta.</li>
      <li><b>Meter la tarea en el entrenamiento.</b> Que la pérdida sepa qué importa para actuar (CALI con dinámica inversa, JudgeJEPA con un juez) o que admita varios futuros (S-JEPA).</li>
    </ol>
  {/snippet}
  {#snippet keys()}
    <li><span>El problema común: aprender, sin etiquetas, una representación que guarde lo que cambia con tus acciones, olvide lo demás, y no se rompa al mirar lejos.</span></li>
    <li><span>Las piezas A y B (no colapsar, qué guardar) dominaron hasta 2025. Las piezas C y D (incertidumbre, actuar) dominan en 2026.</span></li>
    <li><span>El problema abierto más claro es la planificación jerárquica a largo plazo. Hoy se resuelve con grafos y submetas, no con un H-JEPA entrenado de punta a punta.</span></li>
  {/snippet}
  {#snippet deep()}
    <p>Un ejemplo concreto que junta las cuatro piezas. Un robot debe empujar una pieza en T hasta una marca a 75 pasos.</p>
    <p>A: el encoder no debe dar el mismo vector para todas las imágenes. B: debe guardar la posición de la T y del brazo, y olvidar el color de la mesa. C: no sabe la fricción exacta, así que el mismo empujón puede dar varios resultados. D: con todo eso, el planificador aún puede quedarse quieto creyendo que avanza (capítulo 12), o perderse por mirar demasiado lejos (capítulo 13).</p>
    <p>Esta síntesis es una lectura de los papers de la guía, no una conclusión de ningún paper. Las diez lecturas se resumieron desde su abstract.</p>
  {/snippet}
</Chapter>
