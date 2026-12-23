<script lang="ts">
  import { app } from './app.svelte'
  import type { Kind } from './catalog'

  /** Says what the value is now and, while it is being changed, how far it has moved. */
  let { kind, from }: { kind: Kind; from: number | null } = $props()
  const moved = $derived(from === null ? '' : app.change(kind, from))
</script>

<span class="readout"><b>{app.text(kind)}</b>{#if moved}<i>{moved}</i>{/if}</span>

<style>
  .readout {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px 8px;
    font-variant-numeric: tabular-nums;
  }
  i {
    font-style: normal;
    font-size: 14px;
    font-weight: 650;
    padding: 1px 8px;
    border-radius: 10px;
    background: var(--tk-accent);
    color: var(--tk-on-accent);
  }
</style>
