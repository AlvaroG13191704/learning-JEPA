<script lang="ts">
  import { atlas } from './store.svelte';
  import Icon from './Icon.svelte';
  import Chips from './Chips.svelte';
  import McDemo from '../demos/McDemo.svelte';
  import StallDemo from '../demos/StallDemo.svelte';

  type RadarTopic = 'all' | 'plan' | 'robot' | 'otros';
  const radarPapers: { t: string; date: string; who: string; id: string; topic: Exclude<RadarTopic, 'all'>; idea: string }[] = [
    { t: 'Mid-JEPA', date: '2 dic 2026', who: 'Hu, Hong, Wang et al.', id: '2612.03235', topic: 'plan',
      idea: 'Predice submetas latentes en el punto medio del camino de forma recursiva; aprende representación y control a la vez (+13 pts en control).' },
    { t: 'Invariance Is Not Enough (CALI)', date: '4 dic 2026', who: 'Li, Song', id: '2612.07779', topic: 'plan',
      idea: 'Añade una pérdida de dinámica inversa para que los distractores en movimiento no confundan al planificador (>90 % con distractores nuevos).' },
    { t: 'JudgeJEPA', date: '2 dic 2026', who: 'Xie, Zheng, Yang, Guo', id: '2612.04116', topic: 'plan',
      idea: 'Un LLM multimodal evalúa qué futuros predichos son creíbles y útiles, ponderando las partes del futuro que deciden el resultado.' },
    { t: 'ActWorld-JEPA', date: '12 nov 2026', who: 'Song, Zhang, Jia et al.', id: '2611.16579', topic: 'robot',
      idea: 'Conducción autónoma: predice el futuro latente para cada trayectoria candidata y reordena los planes del vehículo.' },
    { t: 'JEPA4R', date: '15 nov 2026', who: 'Dong, Liang, Li et al.', id: '2611.19771', topic: 'robot',
      idea: 'Modelo del mundo sobre nubes de puntos 3D de una cámara de profundidad; entrena en simulación y opera en un brazo real sin ajuste.' },
    { t: 'JEPA Dots', date: '19 nov 2026', who: 'Pan, Li, Li et al.', id: '2611.24062', topic: 'robot',
      idea: 'Separa qué pasará si ejecuto una acción de qué pide la instrucción (84,9 % en 40 tareas de LIBERO con 39M parámetros).' },
    { t: 'JEPA-Tuner', date: '24 nov 2026', who: 'Qu, Xie, Hong et al.', id: '2611.29096', topic: 'robot',
      idea: 'Ajusta modelos visión-lenguaje-acción con un predictor JEPA: el robot prepara la siguiente acción mientras ejecuta la actual.' },
    { t: 'JEPA-PS', date: '19 nov 2026', who: 'Debnath, Roy Choudhury', id: '2611.23608', topic: 'otros',
      idea: 'JEPA como optimizador de caja negra: lee un historial corto de evaluaciones y propone el siguiente punto en una sola pasada.' },
    { t: 'CardiacJEPA', date: '1 dic 2026', who: 'Zhang, Zhang, Lyu et al.', id: '2612.01209', topic: 'otros',
      idea: 'Modelos 3D del corazón que usan segmentación por regiones para guiar qué parches predecir con pocas etiquetas.' },
    { t: 'JEPA-Loc', date: '3 dic 2026', who: 'Zhang, Xie, Wong', id: '2612.05238', topic: 'otros',
      idea: 'Detecta en qué instante falla un video generado por IA usando el error predictivo de V-JEPA como detector de anomalías físicas.' },
  ];
  let radarTopic = $state<RadarTopic>('all');
  const shownRadar = $derived(radarPapers.filter((p) => radarTopic === 'all' || p.topic === radarTopic));

  function onKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape' && atlas.drawer === 'reference') {
      atlas.closeDrawer();
    }
  }
</script>

<svelte:window onkeydown={onKeydown} />

{#if atlas.drawer === 'reference'}
  <div
    class="fixed inset-0 z-50 flex justify-end bg-masthead/60"
    role="presentation"
    onclick={(e) => { if (e.target === e.currentTarget) atlas.closeDrawer(); }}
  >
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Notas laterales y radar de lecturas recientes"
      class="flex h-full w-full max-w-[600px] flex-col border-l border-line-strong bg-paper text-ink shadow-2xl"
    >
      <div class="flex items-center justify-between gap-3 border-b border-line bg-surface px-5 py-4">
        <div class="flex items-center gap-2">
          <Icon name="archive" size={16} class="text-pred" />
          <h2 class="font-display text-[1.15rem] font-bold text-ink">Cajón lateral y radar 2026</h2>
        </div>
        <button
          type="button"
          onclick={() => atlas.closeDrawer()}
          aria-label="Cerrar cajón lateral"
          class="inline-flex cursor-pointer items-center gap-1 rounded-[3px] border border-line bg-paper px-2.5 py-1.5 text-[0.8rem] font-semibold text-ink hover:border-ink"
        >
          <Icon name="close" size={14} />
          <span>Cerrar</span>
        </button>
      </div>

      <div class="flex flex-wrap gap-1 border-b border-line bg-rail px-5 py-2.5" role="tablist" aria-label="Secciones del cajón">
        <button
          type="button"
          role="tab"
          aria-selected={atlas.refTab === 'mc-jepa'}
          onclick={() => (atlas.refTab = 'mc-jepa')}
          class="cursor-pointer rounded-[3px] border px-2.5 py-1.5 text-[0.78rem] font-semibold transition-colors
            {atlas.refTab === 'mc-jepa' ? 'border-ink bg-ink text-paper' : 'border-line bg-surface text-muted hover:text-ink'}"
        >
          MC-JEPA
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={atlas.refTab === 'vjepa-21'}
          onclick={() => (atlas.refTab = 'vjepa-21')}
          class="cursor-pointer rounded-[3px] border px-2.5 py-1.5 text-[0.78rem] font-semibold transition-colors
            {atlas.refTab === 'vjepa-21' ? 'border-ink bg-ink text-paper' : 'border-line bg-surface text-muted hover:text-ink'}"
        >
          V-JEPA 2.1
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={atlas.refTab === 'unstick'}
          onclick={() => (atlas.refTab = 'unstick')}
          class="cursor-pointer rounded-[3px] border px-2.5 py-1.5 text-[0.78rem] font-semibold transition-colors
            {atlas.refTab === 'unstick' ? 'border-ink bg-ink text-paper' : 'border-line bg-surface text-muted hover:text-ink'}"
        >
          Atascados (Unstick)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={atlas.refTab === 'radar'}
          onclick={() => (atlas.refTab = 'radar')}
          class="cursor-pointer rounded-[3px] border px-2.5 py-1.5 text-[0.78rem] font-semibold transition-colors
            {atlas.refTab === 'radar' ? 'border-ink bg-ink text-paper' : 'border-line bg-surface text-muted hover:text-ink'}"
        >
          Radar nov–dic 2026
        </button>
      </div>

      <div class="flex-1 overflow-y-auto px-5 py-5">
        {#if atlas.refTab === 'mc-jepa'}
          <div class="space-y-4">
            <h3 class="font-display text-[1.25rem] font-bold">MC-JEPA: movimiento y contenido en paralelo</h3>
            <p class="font-mono text-[0.74rem] text-muted">
              Bardes, Ponce &amp; LeCun · jul 2023 ·
              <a href="https://arxiv.org/abs/2307.12698" target="_blank" rel="noopener">arXiv:2307.12698</a>
            </p>
            <p class="text-[0.94rem] leading-relaxed text-ink">
              <b>Por qué está en el cajón lateral y no como capítulo troncal:</b> MC-JEPA demostró que una sola red ConvNeXt-T podía aprender flujo óptico piramidal en video y contenido semántico en imágenes (con VICReg) al mismo tiempo. La línea principal de video avanzó luego por Vision Transformers con tubos 3D en <b>V-JEPA</b> y <b>V-JEPA 2</b>.
            </p>
            <McDemo />
            <p class="text-[0.9rem] leading-relaxed text-muted">
              <b>Aporte clave a recordar:</b> el movimiento delata los bordes de los objetos (los píxeles que se mueven juntos suelen pertenecer al mismo cuerpo) y el contenido resuelve zonas sin textura donde el flujo óptico se pierde.
            </p>
          </div>

        {:else if atlas.refTab === 'vjepa-21'}
          <div class="space-y-4">
            <h3 class="font-display text-[1.25rem] font-bold">V-JEPA 2.1: características densas para visión y robótica</h3>
            <p class="font-mono text-[0.74rem] text-muted">
              Mur-Labadia, Muckley, Bar, Assran, LeCun, Ballas &amp; Bardes · mar/jun 2026 ·
              <a href="https://arxiv.org/abs/2603.14482" target="_blank" rel="noopener">arXiv:2603.14482</a>
            </p>
            <p class="text-[0.94rem] leading-relaxed text-ink">
              Evolución directa sobre V-JEPA 2 enfocada en tareas densas pixel-a-pixel (estimación de profundidad, seguimiento de puntos, segmentación y agarre robótico fino), donde el V-JEPA original perdía precisión espacial.
            </p>
            <div class="border border-line border-t-2 border-t-ctx bg-surface p-4 text-[0.9rem]">
              <h4 class="font-display font-bold text-ink">Tres cambios técnicos clave</h4>
              <ul class="mt-2.5 space-y-2 text-muted">
                <li><b>Pérdida predictiva densa:</b> supervisa tanto los tokens ocultos como el contexto visible para afilar las representaciones locales.</li>
                <li><b>Auto-supervisión profunda:</b> aplica la pérdida en capas intermedias del encoder, no solo en la salida final.</li>
                <li><b>Tokenizadores multimodales imagen/video:</b> unifica entrenamiento denso en imágenes estáticas y clips temporales.</li>
              </ul>
            </div>
            <button
              type="button"
              onclick={() => { atlas.closeDrawer(); atlas.goModule('world-models'); }}
              class="chip"
            >
              <span>Ver Módulo 04: World Models y V-JEPA 2</span>
              <Icon name="arrow-right" size={14} />
            </button>
          </div>

        {:else if atlas.refTab === 'unstick'}
          <div class="space-y-4">
            <h3 class="font-display text-[1.25rem] font-bold">Atascados (Unstick): por qué fallan los planificadores JEPA</h3>
            <p class="font-mono text-[0.74rem] text-muted">
              Lee, Lee &amp; Choi (Seoul National University) · 20 nov 2026 ·
              <a href="https://arxiv.org/abs/2611.25415" target="_blank" rel="noopener">arXiv:2611.25415</a>
            </p>
            <p class="text-[0.94rem] leading-relaxed text-ink">
              En al menos el <b>96 % de los fallos</b> en tareas de empuje (PushT y PushObj), la pieza no se mueve y el planificador queda atrapado en un punto fijo porque replanifica desde el plan anterior (y el modelo cree que quedarse quieto es buena idea).
            </p>
            <StallDemo />
            <div class="border border-line border-t-2 border-t-line-strong bg-surface p-4 text-[0.9rem] space-y-2">
              <p class="text-ink"><b>Dos rompe-bucles sin tocar los pesos:</b> (1) guardar cada residuo <code>r_t = z_(t+1) − f(z_t, a_t)</code> y sumarlo a predicciones similares (sube PushT de 53,3 % a 78,7 %), y (2) reiniciar cada replanificación desde un plan al azar (76,0 %), recuperando el 80–82 % de la mejora de AdaJEPA sin reentrenar en vuelo.</p>
            </div>
            <button
              type="button"
              onclick={() => { atlas.closeDrawer(); atlas.goModule('world-models'); }}
              class="chip"
            >
              <span>Conectar con Módulo 04: World Models</span>
              <Icon name="arrow-right" size={14} />
            </button>
          </div>

        {:else}
          <div class="space-y-4">
            <h3 class="font-display text-[1.25rem] font-bold">Radar de lecturas recientes (nov–dic 2026)</h3>
            <p class="text-[0.92rem] leading-relaxed text-muted">
              Diez papers de las últimas semanas resumidos a partir de sus abstracts en arXiv, apartados del tronco para no saturar los 5 módulos principales.
            </p>
            <div class="[&_.controls]:mt-0">
              <Chips label="Filtrar radar por tema" bind:value={radarTopic} options={[
                { value: 'all', label: 'Todos (10)' },
                { value: 'plan', label: 'Planificación' },
                { value: 'robot', label: 'Robótica' },
                { value: 'otros', label: 'Otros' },
              ]} />
            </div>
            <div class="divide-y divide-line border-y border-line bg-surface">
              {#each shownRadar as p}
                <article class="p-3.5">
                  <div class="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 class="font-display text-[0.98rem] font-bold text-ink">{p.t}</h4>
                    <a
                      href="https://arxiv.org/abs/{p.id}"
                      target="_blank"
                      rel="noopener"
                      class="inline-flex items-center gap-1 font-mono text-[0.72rem]"
                    >
                      <span>arXiv:{p.id}</span>
                      <Icon name="external" size={11} />
                    </a>
                  </div>
                  <p class="mt-0.5 font-mono text-[0.7rem] text-muted">{p.who} · {p.date}</p>
                  <p class="mt-1.5 text-[0.86rem] leading-relaxed text-ink">{p.idea}</p>
                </article>
              {/each}
            </div>
          </div>
        {/if}
      </div>
    </div>
  </div>
{/if}
