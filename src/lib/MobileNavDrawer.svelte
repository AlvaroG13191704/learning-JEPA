<script lang="ts">
  import { MODULES } from './curriculum';
  import { atlas } from './store.svelte';
  import Icon from './Icon.svelte';

  function onKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape' && atlas.drawer === 'mobile-nav') {
      atlas.closeDrawer();
    }
  }
</script>

<svelte:window onkeydown={onKeydown} />

{#if atlas.drawer === 'mobile-nav'}
  <div
    class="fixed inset-0 z-50 flex justify-start bg-masthead/60 lg:hidden"
    role="presentation"
    onclick={(e) => { if (e.target === e.currentTarget) atlas.closeDrawer(); }}
  >
    <div
      id="mobile-nav-drawer"
      role="dialog"
      aria-modal="true"
      aria-label="Índice de navegación móvil"
      class="flex h-full w-full max-w-[330px] flex-col border-r border-line-strong bg-paper text-ink shadow-2xl"
    >
      <nav aria-label="Módulos del Atlas JEPA" class="flex min-h-0 flex-1 flex-col">
      <div class="flex items-center justify-between border-b border-line bg-masthead px-4 py-3 text-masthead-ink">
        <span class="font-display text-[1.1rem] font-extrabold">Atlas JEPA</span>
        <button
          type="button"
          onclick={() => atlas.closeDrawer()}
          aria-label="Cerrar índice"
          class="inline-flex cursor-pointer items-center gap-1 rounded-[3px] border border-masthead-line px-2 py-1 text-[0.78rem] text-masthead-ink"
        >
          <Icon name="close" size={14} />
          <span>Cerrar</span>
        </button>
      </div>

      <div class="flex-1 overflow-y-auto p-4 space-y-5">
        <div>
          <p class="mb-2 font-mono text-[0.7rem] tracking-[.08em] text-muted uppercase">
            Base troncal (empieza aquí)
          </p>
          <div class="grid gap-1.5">
            {#each MODULES.filter((m) => m.group === 'troncal') as mod}
              {@const active = atlas.route.view === 'module' && atlas.route.moduleId === mod.id}
              <button
                type="button"
                onclick={() => atlas.goModule(mod.id)}
                class="flex w-full cursor-pointer items-start justify-between gap-2 rounded-[3px] border px-3 py-2.5 text-left
                  {active ? 'border-ctx bg-ctx-soft' : 'border-line bg-surface'}"
              >
                <div class="min-w-0">
                  <span class="block font-mono text-[0.68rem] text-ctx">{mod.groupLabel}</span>
                  <span class="block text-[0.9rem] font-bold text-ink">{mod.shortTitle}</span>
                  <span class="block font-mono text-[0.68rem] text-muted">{mod.papersSummary}</span>
                </div>
                {#if atlas.completed[mod.id]}
                  <Icon name="check" size={14} class="mt-0.5 text-ok" />
                {/if}
              </button>
            {/each}
          </div>
        </div>

        <div>
          <p class="mb-2 font-mono text-[0.7rem] tracking-[.08em] text-muted uppercase">
            Ramas independientes (en cualquier orden)
          </p>
          <div class="grid gap-1.5">
            {#each MODULES.filter((m) => m.group === 'rama') as mod}
              {@const active = atlas.route.view === 'module' && atlas.route.moduleId === mod.id}
              <button
                type="button"
                onclick={() => atlas.goModule(mod.id)}
                class="flex w-full cursor-pointer items-start justify-between gap-2 rounded-[3px] border px-3 py-2.5 text-left
                  {active ? 'border-ctx bg-ctx-soft' : 'border-line bg-surface'}"
              >
                <div class="min-w-0">
                  <span class="block font-mono text-[0.68rem] text-muted">{mod.groupLabel}</span>
                  <span class="block text-[0.9rem] font-bold text-ink">{mod.shortTitle}</span>
                  <span class="block font-mono text-[0.68rem] text-muted">{mod.papersSummary}</span>
                </div>
                {#if atlas.completed[mod.id]}
                  <Icon name="check" size={14} class="mt-0.5 text-ok" />
                {/if}
              </button>
            {/each}
          </div>
        </div>

        <div class="border-t border-line pt-4 grid gap-2">
          <button
            type="button"
            onclick={() => atlas.goTo({ view: 'map' })}
            class="chip w-full justify-start"
          >
            <Icon name="map" size={14} />
            <span>Mapa conceptual y convergencia</span>
          </button>
          <button
            type="button"
            onclick={() => atlas.goTo({ view: 'foundations' })}
            class="chip w-full justify-start"
          >
            <Icon name="layers" size={14} />
            <span>Caja de Fundamentos (8 bases)</span>
          </button>
          <button
            type="button"
            onclick={() => atlas.goTo({ view: 'lab' })}
            class="chip w-full justify-start"
          >
            <Icon name="code" size={14} />
            <span>Práctica e investigación (jepa-lab)</span>
          </button>
          <button
            type="button"
            onclick={() => atlas.openReference('mc-jepa')}
            class="chip w-full justify-start"
          >
            <Icon name="archive" size={14} />
            <span>Notas laterales y radar 2026</span>
          </button>
        </div>
      </div>

      <div class="border-t border-line bg-rail px-4 py-3 font-mono text-[0.72rem] text-muted">
        Progreso local: <b class="text-ink">{atlas.completedCount} de 5</b> módulos dominados
      </div>
      </nav>
    </div>
  </div>
{/if}
