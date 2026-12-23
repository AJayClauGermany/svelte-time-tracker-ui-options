<script lang="ts">
  import type { CountdownTimer } from '../core/timers.svelte'

  let { timer, startLabel = 'Start', onstart }: { timer: CountdownTimer; startLabel?: string; onstart?: () => void } = $props()
</script>

<div class="transport">
  <button class="main" disabled={!timer.duration} onclick={() => (onstart && !timer.running ? onstart() : timer.toggle())}>
    {timer.running ? 'Pause' : timer.active && !timer.done ? 'Resume' : timer.done ? 'Again' : startLabel}
  </button>
  {#if timer.active}<button onclick={() => timer.reset()}>Reset</button>{/if}
</div>

<style>
  .transport {
    display: flex;
    justify-content: center;
    gap: 6px;
  }
  button {
    min-height: 42px;
    padding: 0 18px !important;
    border-radius: 21px;
    font-size: 16px !important;
    font-weight: 650 !important;
    background: var(--tk-soft) !important;
  }
  .main {
    background: var(--tk-accent) !important;
    color: var(--tk-on-accent) !important;
  }
  button:disabled {
    opacity: 0.4;
    cursor: default;
  }
</style>
