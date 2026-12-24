<script lang="ts">
  export type IconName =
    | 'sun' | 'moon' | 'map' | 'archive' | 'menu' | 'close'
    | 'check' | 'arrow-right' | 'arrow-left' | 'external'
    | 'play' | 'pause' | 'code' | 'layers' | 'bookmark' | 'refresh';

  interface Props {
    name: IconName;
    size?: number;
    class?: string;
  }
  let { name, size = 16, class: className = '' }: Props = $props();
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 20 20"
  fill="none"
  stroke="currentColor"
  stroke-width="1.6"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
  class="inline-block shrink-0 {className}"
>
  {#if name === 'sun'}
    <circle cx="10" cy="10" r="3.5" />
    <path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4" />
  {:else if name === 'moon'}
    <path d="M16.5 11.8A6.5 6.5 0 0 1 8.2 3.5a6.5 6.5 0 1 0 8.3 8.3Z" />
  {:else if name === 'map'}
    <path d="M2.5 4.5 7.5 3l5 1.8 5-1.8v12.5l-5 1.8-5-1.8-5 1.8V4.5Z" />
    <path d="M7.5 3v12.5M12.5 4.8v12.5" />
  {:else if name === 'archive'}
    <rect x="2.5" y="3.5" width="15" height="3.5" rx="1" />
    <path d="M4 7v8.5a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V7" />
    <path d="M8 10.5h4" />
  {:else if name === 'menu'}
    <path d="M3 5.5h14M3 10h14M3 14.5h14" />
  {:else if name === 'close'}
    <path d="M5 5l10 10M15 5 5 15" />
  {:else if name === 'check'}
    <path d="M4.5 10.5 8.2 14.2 15.8 6.2" />
  {:else if name === 'arrow-right'}
    <path d="M4 10h12M11 5l5 5-5 5" />
  {:else if name === 'arrow-left'}
    <path d="M16 10H4M9 5l-5 5 5 5" />
  {:else if name === 'external'}
    <path d="M11 3.5h5.5V9M16.5 3.5 9.5 10.5" />
    <path d="M14.5 11.5v4a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h4" />
  {:else if name === 'play'}
    <polygon points="6,4.5 15.5,10 6,15.5" fill="currentColor" stroke="none" />
  {:else if name === 'pause'}
    <rect x="5.5" y="4.5" width="3" height="11" rx="0.5" fill="currentColor" stroke="none" />
    <rect x="11.5" y="4.5" width="3" height="11" rx="0.5" fill="currentColor" stroke="none" />
  {:else if name === 'code'}
    <path d="M7 6 3 10l4 4M13 6l4 4-4 4M11 4.5 9 15.5" />
  {:else if name === 'layers'}
    <path d="M10 3 2.5 7l7.5 4 7.5-4L10 3Z" />
    <path d="m2.5 10.5 7.5 4 7.5-4M2.5 14l7.5 4 7.5-4" />
  {:else if name === 'bookmark'}
    <path d="M5 3.5h10v13.5l-5-3.2-5 3.2V3.5Z" />
  {:else if name === 'refresh'}
    <path d="M16 10a6 6 0 1 1-1.7-4.2L16 7.5" />
    <path d="M16 3.5v4h-4" />
  {/if}
</svg>
