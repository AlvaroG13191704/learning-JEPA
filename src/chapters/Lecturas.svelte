<script lang="ts">
  import Chapter from '../lib/Chapter.svelte';
  import Chips from '../lib/Chips.svelte';

  type Topic = 'plan' | 'robot' | 'otros';
  const topicName: Record<Topic, string> = { plan: 'Planificar con modelos del mundo', robot: 'Robots y conducción', otros: 'Otras aplicaciones' };
  const papers: { t: string; date: string; who: string; id: string; topic: Topic; idea: string; link?: string }[] = [
    { t: 'Mid-JEPA', date: '2 dic 2026', who: 'Hu, Hong, Wang et al.', id: '2612.03235', topic: 'plan', link: 'p13',
      idea: 'Predice submetas latentes en el punto medio del camino, de forma recursiva. Aprende representación y control a la vez, y sube el éxito en control unos 13 puntos.' },
    { t: 'Invariance Is Not Enough (CALI)', date: '4 dic 2026', who: 'Li, Song', id: '2612.07779', topic: 'plan', link: 'p12',
      idea: 'Los objetos que se mueven solos confunden al planificador, aunque el encoder ignore su apariencia. Añade una pérdida de dinámica inversa y logra más de 90 % con distractores nuevos.' },
    { t: 'JudgeJEPA', date: '2 dic 2026', who: 'Xie, Zheng, Yang, Guo', id: '2612.04116', topic: 'plan', link: 'p11',
      idea: 'Un LLM multimodal juzga qué futuros predichos son creíbles y útiles. Ese juicio da más peso a las partes del futuro que deciden el resultado.' },
    { t: 'ActWorld-JEPA', date: '12 nov 2026', who: 'Song, Zhang, Jia et al.', id: '2611.16579', topic: 'robot',
      idea: 'Conducción autónoma. Predice el futuro latente para cada trayectoria candidata y reordena los planes del coche.' },
    { t: 'JEPA4R', date: '15 nov 2026', who: 'Dong, Liang, Li et al.', id: '2611.19771', topic: 'robot',
      idea: 'Modelo del mundo sobre nubes de puntos 3D de una cámara de profundidad. Entrena en simulación y funciona en un brazo real sin ajuste.' },
    { t: 'JEPA Dots', date: '19 nov 2026', who: 'Pan, Li, Li et al.', id: '2611.24062', topic: 'robot',
      idea: 'Separa "qué pasará si hago esto" de "qué pide la instrucción". 84,9 % en 40 tareas de LIBERO con solo 39M parámetros.' },
    { t: 'JEPA-Tuner', date: '24 nov 2026', who: 'Qu, Xie, Hong et al.', id: '2611.29096', topic: 'robot',
      idea: 'Ajusta modelos visión-lenguaje-acción con un predictor JEPA. El robot prepara la siguiente acción mientras ejecuta la actual.' },
    { t: 'JEPA-PS', date: '19 nov 2026', who: 'Debnath, Roy Choudhury', id: '2611.23608', topic: 'otros',
      idea: 'JEPA como optimizador de caja negra. Lee un historial corto de evaluaciones y propone el siguiente punto en una sola pasada.' },
    { t: 'CardiacJEPA', date: '1 dic 2026', who: 'Zhang, Zhang, Lyu et al.', id: '2612.01209', topic: 'otros',
      idea: 'Modelos 3D del corazón. Usa la segmentación por regiones para guiar qué parches predecir, y necesita pocas etiquetas.' },
    { t: 'JEPA-Loc', date: '3 dic 2026', who: 'Zhang, Xie, Wong', id: '2612.05238', topic: 'otros',
      idea: 'Detecta en qué momento falla un video generado por IA. Usa la sorpresa de V-JEPA: donde predice mal, algo es físicamente raro.' },
  ];
  let topic = $state<'all' | Topic>('all');
  const shown = $derived(papers.filter((p) => topic === 'all' || p.topic === topic));
</script>

<Chapter id="lecturas" year="nov–dic 2026" meta={['10 papers', 'para leer después']} title="Lecturas: lo más reciente">
  {#snippet oneliner()}Diez papers de las últimas semanas, en una línea cada uno. Casi todos usan JEPA como <b>modelo del mundo para actuar</b>.{/snippet}
  {#snippet story()}
    <p>Estos papers no tienen capítulo propio. Cada tarjeta resume su abstract de arXiv. Los capítulos 11 a 13 son los que se leyeron completos. Si una tarjeta tiene un enlace a un capítulo, léela después de ese capítulo.</p>
    <div class="mt-4 flex flex-wrap items-center gap-2">
      <Chips label="Tema" bind:value={topic} options={[
        { value: 'all', label: 'Todos' },
        { value: 'plan', label: topicName.plan },
        { value: 'robot', label: topicName.robot },
        { value: 'otros', label: topicName.otros },
      ]} />
    </div>
  {/snippet}
  {#snippet after()}
    <ul class="mt-4 grid max-w-[900px] grid-cols-[repeat(auto-fill,minmax(270px,1fr))] gap-3">
      {#each shown as p (p.id)}
        <li class="flex flex-col rounded-[10px] border border-line bg-surface px-3.5 py-3">
          <span class="font-mono text-[.72rem] text-muted">{p.date} · {topicName[p.topic]}</span>
          <a href="https://arxiv.org/abs/{p.id}" class="mt-0.5 font-display font-bold">{p.t}</a>
          <span class="text-[.82rem] text-muted">{p.who}</span>
          <p class="mt-1.5 text-[.95rem] leading-snug">{p.idea}</p>
          <span class="mt-auto pt-2 font-mono text-[.72rem] text-muted">arXiv {p.id}{#if p.link} · <a href="#{p.link}">leer tras el cap. {p.link.slice(1)}</a>{/if}</span>
        </li>
      {/each}
    </ul>
  {/snippet}
</Chapter>
