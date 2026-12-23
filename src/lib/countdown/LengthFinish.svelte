<script lang="ts">
  import { Detent } from 'svelte-detent'
  import { now } from 'svelte-time'
  import { cueChange } from '../core/feedback.svelte'
  import { CountdownTimer } from '../core/timers.svelte'
  import { clock, hms, nowMinutes } from '../core/time'
  import Transport from './Transport.svelte'

  let { timer = new CountdownTimer(), hour12 = true }: { timer?: CountdownTimer; hour12?: boolean } = $props()

  // Same list on both wheels: one names each length, the other names the moment it would finish.
  const lengths = Array.from({ length: 60 }, (_, i) => i + 1)
  const start = $derived(nowMinutes(now(10_000).toDate()))
  const picked = $derived(Math.min(60, Math.max(1, Math.round(timer.duration / 60))))

  function set(min: number) {
    if (min * 60 === timer.duration) return
    cueChange(timer.duration, min * 60, 300)
    timer.set(min * 60)
  }
  let width = $state(320)
  const size = $derived(width < 260 ? 32 : 42)
</script>

<div class="tk both" bind:clientWidth={width} style:--row="{size}px">
  <div class="heads"><span>Lasts</span><span>Ends</span></div>
  {#if timer.active}
    <div class="live">
      <b>{hms(Math.ceil(timer.remaining))}</b>
      <b>{clock(start + Math.ceil(timer.remaining / 60), hour12)}</b>
    </div>
  {:else}
    <div class="wheels">
      <Detent
        items={lengths} value={picked} label="Length in minutes" itemSize={size} visibleCount={5} changeOn="tick"
        indicator={{ shape: 'none' }} getLabel={(n) => `${n} minutes`} onChange={set}
        style={{ '--detent-font-size': `${size * 0.55}px` }}
      >
        {#snippet item(n)}{n} min{/snippet}
      </Detent>
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7h13l-4-4M17 13H4l4 4" /></svg>
      <Detent
        items={lengths} value={picked} label="Finish time" itemSize={size} visibleCount={5} changeOn="tick"
        indicator={{ shape: 'none' }} getLabel={(n) => clock(start + n, hour12)} onChange={set}
        style={{ '--detent-font-size': `${size * 0.55}px` }}
      >
        {#snippet item(n)}{clock(start + n, hour12)}{/snippet}
      </Detent>
    </div>
  {/if}
  <Transport {timer} />
</div>

<style>
  .both {
    width: 320px;
    font-weight: 600;
  }
  .heads,
  .live {
    display: grid;
    grid-template-columns: 1fr 1fr;
    text-align: center;
  }
  .heads {
    font-size: 15px;
    color: var(--tk-dim);
  }
  .live {
    height: calc(var(--row) * 5);
    align-items: center;
    font-size: min(34px, 10cqw);
  }
  .wheels {
    position: relative;
    display: flex;
    align-items: center;
  }
  .wheels::before {
    content: '';
    position: absolute;
    inset: calc(50% - var(--row) / 2) 0 auto;
    height: var(--row);
    border-radius: 10px;
    background: var(--tk-soft);
  }
  .wheels > :global(*) {
    flex: 1;
    min-width: 0;
  }
  svg {
    position: relative;
    flex: none !important;
    width: 20px !important;
    fill: none;
    stroke: var(--tk-accent);
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .both :global(.transport) {
    margin-top: 10px;
  }
</style>
