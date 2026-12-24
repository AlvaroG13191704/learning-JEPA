<script lang="ts">
  import Masthead from './lib/Masthead.svelte';
  import ReferenceDrawer from './lib/ReferenceDrawer.svelte';
  import MobileNavDrawer from './lib/MobileNavDrawer.svelte';
  import { atlas } from './lib/store.svelte';
  import M1Core from './modules/M1Core.svelte';
  import M2Collapse from './modules/M2Collapse.svelte';
  import M3Modalities from './modules/M3Modalities.svelte';
  import M4WorldModels from './modules/M4WorldModels.svelte';
  import M5LanguageGeometry from './modules/M5LanguageGeometry.svelte';
  import ConceptMap from './modules/ConceptMap.svelte';
  import LabGuide from './modules/LabGuide.svelte';
</script>

<a
  href="#contenido-principal"
  class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-[3px] focus:bg-ink focus:px-3 focus:py-2 focus:text-[0.84rem] focus:font-semibold focus:text-paper focus:no-underline"
>
  Saltar al contenido principal
</a>

<div class="flex min-h-screen flex-col bg-paper text-ink">
  <Masthead />

  <main id="contenido-principal" class="flex-1">
    {#if atlas.route.view === 'map'}
      <ConceptMap />
    {:else if atlas.route.view === 'lab'}
      <LabGuide />
    {:else if atlas.route.moduleId === 'nucleo'}
      <M1Core />
    {:else if atlas.route.moduleId === 'colapso'}
      <M2Collapse />
    {:else if atlas.route.moduleId === 'modalidades'}
      <M3Modalities />
    {:else if atlas.route.moduleId === 'world-models'}
      <M4WorldModels />
    {:else}
      <M5LanguageGeometry />
    {/if}
  </main>

  <footer class="border-t border-line bg-rail text-[0.84rem] text-muted">
    <div class="mx-auto flex max-w-[1320px] flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
      <div>
        <span class="font-display font-bold text-ink">Atlas JEPA</span>
        <span class="mx-2 text-line" aria-hidden="true">|</span>
        <span>Guía conceptual e interactiva · 2020–2026 · 5 módulos y 15 simulaciones en vivo</span>
      </div>
      <div class="flex flex-wrap items-center gap-4 font-mono text-[0.74rem]">
        <button
          type="button"
          onclick={() => atlas.goTo({ view: 'map' })}
          class="cursor-pointer border-0 bg-transparent p-0 text-ctx underline hover:text-pred"
        >
          Mapa conceptual
        </button>
        <button
          type="button"
          onclick={() => atlas.goTo({ view: 'lab' })}
          class="cursor-pointer border-0 bg-transparent p-0 text-ctx underline hover:text-pred"
        >
          Del paper al código
        </button>
        <button
          type="button"
          onclick={() => atlas.openReference('mc-jepa')}
          class="cursor-pointer border-0 bg-transparent p-0 text-ctx underline hover:text-pred"
        >
          Notas laterales
        </button>
      </div>
    </div>
  </footer>
</div>

<ReferenceDrawer />
<MobileNavDrawer />
