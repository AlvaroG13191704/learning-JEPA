<script lang="ts">
  import type { ModuleId } from './curriculum';
  import { atlas } from './store.svelte';
  import Icon from './Icon.svelte';

  export interface CheckOption {
    id: string;
    label: string;
    correct: boolean;
    feedback: string;
  }

  interface Props {
    moduleId: ModuleId;
    question: string;
    options: CheckOption[];
  }

  let { moduleId, question, options }: Props = $props();
  let selectedId = $state<string | null>(null);

  const selected = $derived(options.find((o) => o.id === selectedId) ?? null);
  const isDone = $derived(atlas.completed[moduleId]);

  function pick(opt: CheckOption) {
    selectedId = opt.id;
    if (opt.correct) {
      atlas.markCompleted(moduleId, true);
    }
  }
</script>

<section class="border border-line border-t-2 border-t-line-strong bg-surface p-4" aria-label="Chequeo de comprensión">
  <div class="flex items-start justify-between gap-2">
    <h2 class="font-display text-[1rem] leading-snug font-bold text-ink">{question}</h2>
    {#if isDone}
      <span class="inline-flex shrink-0 items-center gap-1 rounded-[3px] bg-ok-soft px-2 py-0.5 font-mono text-[0.68rem] font-semibold text-ok">
        <Icon name="check" size={12} />
        <span>Listo</span>
      </span>
    {/if}
  </div>

  <p class="mt-1.5 font-body text-[0.8rem] text-muted">
    Verifica tu intuición en 10 segundos antes de avanzar.
  </p>

  <div class="mt-3 grid gap-2" role="radiogroup" aria-label={question}>
    {#each options as opt}
      {@const active = selectedId === opt.id}
      <button
        type="button"
        role="radio"
        aria-checked={active}
        onclick={() => pick(opt)}
        class="w-full cursor-pointer rounded-[3px] border px-3 py-2 text-left text-[0.86rem] leading-snug transition-colors
          {active && opt.correct
            ? 'border-ok bg-ok-soft text-ink font-semibold'
            : active && !opt.correct
              ? 'border-bad bg-bad-soft text-ink'
              : 'border-line bg-paper text-ink hover:border-ink'}"
      >
        {opt.label}
      </button>
    {/each}
  </div>

  {#if selected}
    <p
      class="mt-3 rounded-[3px] border px-3 py-2 text-[0.84rem] leading-relaxed
        {selected.correct ? 'border-ok bg-ok-soft text-ink' : 'border-bad bg-bad-soft text-ink'}"
      role="status"
    >
      {selected.feedback}
    </p>
  {/if}

  {#if !isDone}
    <button
      type="button"
      onclick={() => atlas.markCompleted(moduleId, true)}
      class="mt-3 cursor-pointer border-0 bg-transparent p-0 font-body text-[0.78rem] text-muted underline hover:text-ink"
    >
      Marcar módulo como leído sin responder
    </button>
  {/if}
</section>
