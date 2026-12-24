<script lang="ts">
  import { MODULES, MODULE_BY_ID } from './curriculum';
  import { atlas } from './store.svelte';
  import Icon from './Icon.svelte';

  const currentModule = $derived(
    atlas.route.view === 'module' ? MODULE_BY_ID[atlas.route.moduleId] : null
  );
  const mobileLabel = $derived(
    atlas.route.view === 'map'
      ? 'Mapa conceptual'
      : atlas.route.view === 'foundations'
        ? 'Caja de Fundamentos'
        : atlas.route.view === 'lab'
          ? 'Del paper al código'
          : `${currentModule?.num} · ${currentModule?.shortTitle}`
  );
</script>

<header class="sticky top-0 z-30 border-b border-line bg-surface">
  <!-- Deep-navy broadsheet masthead -->
  <div class="bg-masthead text-masthead-ink">
    <div class="mx-auto flex max-w-[1320px] items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
      <div class="flex min-w-0 items-center gap-3.5">
        <a
          href="#/modulo/nucleo"
          onclick={(e) => { e.preventDefault(); atlas.goModule('nucleo'); }}
          class="font-display text-[1.22rem] font-extrabold tracking-[-.02em] text-masthead-ink no-underline hover:text-masthead-ink"
        >
          Atlas JEPA
        </a>
        <span class="hidden border-l border-masthead-line pl-3.5 font-mono text-[0.72rem] tracking-[.06em] text-masthead-muted md:inline">
          5 módulos · 2020–2026 · {atlas.completedCount}/5 completados
        </span>
      </div>

      <div class="flex items-center gap-2">
        <button
          type="button"
          onclick={() => atlas.goTo({ view: 'foundations' })}
          class="hidden cursor-pointer items-center gap-1.5 rounded-[3px] border border-masthead-line px-2.5 py-1.5 text-[0.78rem] font-medium text-masthead-ink transition-colors hover:border-masthead-muted lg:inline-flex
            {atlas.route.view === 'foundations' ? 'bg-masthead-line' : 'bg-transparent'}"
        >
          <Icon name="layers" size={14} />
          <span>Fundamentos</span>
        </button>

        <button
          type="button"
          onclick={() => atlas.goTo({ view: 'lab' })}
          class="hidden cursor-pointer items-center gap-1.5 rounded-[3px] border border-masthead-line px-2.5 py-1.5 text-[0.78rem] font-medium text-masthead-ink transition-colors hover:border-masthead-muted lg:inline-flex
            {atlas.route.view === 'lab' ? 'bg-masthead-line' : 'bg-transparent'}"
        >
          <Icon name="code" size={14} />
          <span>Práctica e investigación</span>
        </button>

        <button
          type="button"
          onclick={() => atlas.openReference('mc-jepa')}
          class="hidden cursor-pointer items-center gap-1.5 rounded-[3px] border border-masthead-line bg-transparent px-2.5 py-1.5 text-[0.78rem] font-medium text-masthead-ink transition-colors hover:border-masthead-muted sm:inline-flex"
        >
          <Icon name="archive" size={14} />
          <span>Notas laterales</span>
        </button>

        <button
          type="button"
          onclick={() => atlas.toggleTheme()}
          aria-label={atlas.theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
          class="inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] border border-masthead-line bg-transparent px-2.5 py-1.5 text-[0.78rem] font-medium text-masthead-ink transition-colors hover:border-masthead-muted"
        >
          <Icon name={atlas.theme === 'dark' ? 'sun' : 'moon'} size={14} />
          <span class="hidden sm:inline">{atlas.theme === 'dark' ? 'Claro' : 'Oscuro'}</span>
        </button>

        <button
          type="button"
          onclick={() => atlas.toggleMobileNav()}
          aria-expanded={atlas.drawer === 'mobile-nav'}
          aria-controls="mobile-nav-drawer"
          class="inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] border border-masthead-line bg-masthead-line px-2.5 py-1.5 text-[0.78rem] font-semibold text-masthead-ink lg:hidden"
        >
          <Icon name={atlas.drawer === 'mobile-nav' ? 'close' : 'menu'} size={15} />
          <span>Índice</span>
        </button>
      </div>
    </div>
  </div>

  <!-- Desktop synoptic 5-module ledger -->
  <nav
    aria-label="Módulos del Atlas JEPA"
    class="rule-double hidden bg-surface pt-1 lg:block"
  >
    <div class="mx-auto grid max-w-[1320px] grid-cols-[repeat(5,minmax(0,1fr))_auto] px-8">
      {#each MODULES as mod, idx}
        {@const isActive = atlas.route.view === 'module' && atlas.route.moduleId === mod.id}
        {@const isBookmarked = atlas.bookmark === mod.id}
        {@const isDone = atlas.completed[mod.id]}
        <a
          href="#/modulo/{mod.id}"
          onclick={(e) => { e.preventDefault(); atlas.goModule(mod.id); }}
          aria-current={isActive ? 'page' : undefined}
          class="group relative flex flex-col justify-between gap-0.5 border-r border-line px-3.5 py-2.5 no-underline transition-colors
            {idx === 0 ? 'border-l border-line' : ''}
            {isActive ? 'bg-ctx-soft text-ink' : 'bg-surface text-ink hover:bg-rail'}"
        >
          {#if isBookmarked && !isActive}
            <span
              class="absolute top-0 right-2 inline-flex items-center gap-1 bg-ctx px-1.5 py-[2px] font-mono text-[0.62rem] font-semibold tracking-[.06em] text-ctx-ink uppercase"
              title="Último módulo visitado"
            >
              <Icon name="bookmark" size={10} />
              <span>Última visita</span>
            </span>
          {/if}

          <div class="flex items-center gap-1.5 font-mono text-[0.68rem] tracking-[.04em] {isActive ? 'text-ctx font-semibold' : 'text-muted'}">
            <span>{mod.groupLabel}</span>
            {#if isDone}
              <span class="inline-flex items-center text-ok" title="Módulo completado">
                <Icon name="check" size={12} />
              </span>
            {/if}
          </div>
          <span class="font-body text-[0.86rem] leading-tight font-bold text-ink">{mod.shortTitle}</span>
          <span class="truncate font-mono text-[0.68rem] text-muted">{mod.papersSummary}</span>
        </a>
      {/each}

      <a
        href="#/mapa"
        onclick={(e) => { e.preventDefault(); atlas.goTo({ view: 'map' }); }}
        aria-current={atlas.route.view === 'map' ? 'page' : undefined}
        class="flex items-center gap-1.5 border-r border-line px-4 py-2.5 font-mono text-[0.74rem] font-semibold no-underline transition-colors
          {atlas.route.view === 'map'
            ? 'bg-pred-soft text-pred shadow-[inset_0_3px_0_0_var(--pred)]'
            : 'bg-rail text-ink hover:bg-ctx-soft'}"
      >
        <Icon name="map" size={14} />
        <span>Mapa</span>
      </a>
    </div>
  </nav>

  <!-- Mobile compact sticky location bar -->
  <div class="flex items-center justify-between gap-2 border-t-2 border-line-strong bg-rail px-4 py-2 lg:hidden">
    <div class="flex min-w-0 items-center gap-2">
      <span class="truncate font-body text-[0.86rem] font-bold text-ink">{mobileLabel}</span>
      {#if currentModule && atlas.completed[currentModule.id]}
        <span class="text-ok" aria-label="Completado"><Icon name="check" size={14} /></span>
      {/if}
    </div>
    <div class="flex shrink-0 items-center gap-2">
      <button
        type="button"
        onclick={() => atlas.goTo({ view: 'map' })}
        class="inline-flex cursor-pointer items-center gap-1 rounded-[3px] border border-line bg-surface px-2.5 py-1 font-mono text-[0.72rem] font-semibold text-ink"
      >
        <Icon name="map" size={13} />
        <span>Mapa</span>
      </button>
      <span class="font-mono text-[0.72rem] text-muted tabular-nums">{atlas.completedCount}/5</span>
    </div>
  </div>
</header>
