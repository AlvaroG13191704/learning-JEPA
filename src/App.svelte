<script lang="ts">
  import Rail from './lib/Rail.svelte';
  import { chapters } from './lib/chapters';
  import HeroDemo from './demos/HeroDemo.svelte';
  import Idea from './chapters/Idea.svelte';
  import F0Fundamentos from './chapters/F0Fundamentos.svelte';
  import F1Vectores from './chapters/F1Vectores.svelte';
  import F2Gradiente from './chapters/F2Gradiente.svelte';
  import F3Gaussiana from './chapters/F3Gaussiana.svelte';
  import F4Entropia from './chapters/F4Entropia.svelte';
  import F5Cem from './chapters/F5Cem.svelte';
  import F6Transformer from './chapters/F6Transformer.svelte';
  import F7Ssl from './chapters/F7Ssl.svelte';
  import F8Colapso from './chapters/F8Colapso.svelte';
  import P0Byol from './chapters/P0Byol.svelte';
  import P1Lecun from './chapters/P1Lecun.svelte';
  import P2Ijepa from './chapters/P2Ijepa.svelte';
  import P3McJepa from './chapters/P3McJepa.svelte';
  import P4Ajepa from './chapters/P4Ajepa.svelte';
  import P5Vjepa from './chapters/P5Vjepa.svelte';
  import P6Vjepa2 from './chapters/P6Vjepa2.svelte';
  import P7LlmJepa from './chapters/P7LlmJepa.svelte';
  import P8LeJepa from './chapters/P8LeJepa.svelte';
  import P9Platonic from './chapters/P9Platonic.svelte';
  import P10Counterfactual from './chapters/P10Counterfactual.svelte';
  import P11Sjepa from './chapters/P11Sjepa.svelte';
  import P12Stuck from './chapters/P12Stuck.svelte';
  import P13Hops from './chapters/P13Hops.svelte';
  import Lecturas from './chapters/Lecturas.svelte';
  import Convergencia from './chapters/Convergencia.svelte';
  import Dentro from './chapters/Dentro.svelte';
  import Investiga from './chapters/Investiga.svelte';
  import Map from './chapters/Map.svelte';

  const toc = chapters.filter((c) => 'toc' in c);
  const fund = chapters.filter((c) => 'fund' in c);
</script>

<div class="mx-auto grid max-w-[1180px] grid-cols-[200px_minmax(0,1fr)] gap-12 max-[900px]:grid-cols-[minmax(0,1fr)] max-[900px]:gap-0">
  <Rail />
  <main class="min-w-0 pt-6 pb-24">
    <header id="inicio" class="pt-10 pb-6">
      <div class="eyebrow">Una guía narrativa · animaciones · 8 fundamentos · 14 papers + 10 lecturas · 2020 → 2026</div>
      <h1 class="mt-2.5 max-w-[14ch] text-[clamp(2.6rem,6vw,4.4rem)] leading-[1.02] font-extrabold tracking-[-.03em]">
        Predecir el <em class="text-pred not-italic">significado</em>, no los píxeles
      </h1>
      <p class="mt-[18px] max-w-[36ch] text-[1.3rem] leading-[1.45]">
        JEPA es una forma de enseñar a una red a entender el mundo sin etiquetas: tapas una parte de los datos y le pides que adivine
        <b>qué hay ahí</b>, no <b>cómo se ve</b> exactamente.
      </p>
      <HeroDemo />
      <ol class="mt-6 grid max-w-[900px] grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-2.5" aria-label="Índice">
        {#each toc as c}
          <li>
            <a href="#{c.id}" class="block h-full rounded-[10px] border border-line bg-surface px-3.5 py-3 text-ink no-underline hover:border-pred">
              <span class="font-mono text-[.72rem] text-muted">{'toc' in c ? c.toc : ''}</span>
              <span class="mt-0.5 block font-display font-bold">{'title' in c ? c.title : ''}</span>
            </a>
          </li>
        {/each}
      </ol>
      <div class="mt-6 max-w-[900px] rounded-[10px] border border-dashed border-line px-4 py-3.5">
        <div class="eyebrow">¿Te frenan palabras como gaussiana, cross-entropy o L1? Empieza por los fundamentos</div>
        <ol class="mt-2 flex flex-wrap gap-2" aria-label="Fundamentos">
          {#each fund as c}
            <li><a href="#{c.id}" class="chip inline-block no-underline"><span class="font-mono text-[.72rem] text-muted">{c.tag}</span> {'fund' in c ? c.fund : ''}</a></li>
          {/each}
        </ol>
      </div>
    </header>

    <Idea />
    <Dentro />
    <F0Fundamentos />
    <F1Vectores />
    <F2Gradiente />
    <F3Gaussiana />
    <F4Entropia />
    <F5Cem />
    <F6Transformer />
    <F7Ssl />
    <F8Colapso />
    <P0Byol />
    <P1Lecun />
    <P2Ijepa />
    <P3McJepa />
    <P4Ajepa />
    <P5Vjepa />
    <P6Vjepa2 />
    <P7LlmJepa />
    <P8LeJepa />
    <P9Platonic />
    <P10Counterfactual />
    <P11Sjepa />
    <P12Stuck />
    <P13Hops />
    <Lecturas />
    <Convergencia />
    <Map />
    <Investiga />
    <footer class="mt-16 border-t border-line pt-4 text-[.9rem] text-muted">
      Las cifras y detalles de todos los capítulos están contrastados con los PDFs originales (arXiv y, para el documento de LeCun, OpenReview). Antes de citar un número, compruébalo en el paper. Las demos son simplificaciones didácticas en 2D, no reproducciones de los experimentos.
    </footer>
  </main>
</div>
