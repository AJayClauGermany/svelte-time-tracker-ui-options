<script lang="ts">
  import { Detent } from 'svelte-detent'
  import { TimeRange } from 'svelte-time'
  import { cueChange } from '../core/feedback.svelte'
  import { clock, human, mod, span } from '../core/time'

  let {
    start = $bindable(540), end = $bindable(1050), hour12 = true, step = 15,
  }: { start?: number; end?: number; hour12?: boolean; step?: number } = $props()

  const times = $derived(Array.from({ length: 1440 / step }, (_, i) => i * step))
  const near = (v: number) => mod(Math.round(v / step) * step, 1440)
  const len = $derived(span(start, end))
  const stamp = (m: number, add = 0) => new Date(2024, 0, 1 + add, 0, m)
  let width = $state(320)
  const size = $derived(width < 260 ? 32 : 40)
</script>

<div class="tk wheels" bind:clientWidth={width} style:--row="{size}px" style:--detent-font-size="{size * (width < 260 ? 0.48 : 0.52)}px">
  <p><TimeRange start={stamp(start)} end={stamp(end, end < start ? 1 : 0)} format={hour12 ? 'h:mm A' : 'HH:mm'} /></p>
  <div class="pair">
    <Detent
      items={times} value={near(start)} loop label="Start" itemSize={size} visibleCount={5} changeOn="tick"
      indicator={{ shape: 'none' }} getLabel={(t) => clock(t, hour12)} elasticRows={0.4}
      onChange={(v) => { cueChange(start, v); start = v }}
    >
      {#snippet item(t)}{clock(t, hour12)}{/snippet}
    </Detent>
    <!-- The bar between the wheels grows with the gap. -->
    <div class="gap"><i style:height="{Math.max(4, (len / 1440) * 100)}%"></i><b>{human(len * 60)}</b></div>
    <Detent
      items={times} value={near(end)} loop label="End" itemSize={size} visibleCount={5} changeOn="tick"
      indicator={{ shape: 'none' }} getLabel={(t) => clock(t, hour12)} elasticRows={0.4}
      onChange={(v) => { cueChange(end, v); end = v }}
    >
      {#snippet item(t)}{clock(t, hour12)}{/snippet}
    </Detent>
  </div>
</div>

<style>
  .wheels {
    width: 330px;
    font-weight: 600;
  }
  p {
    margin: 0 0 14px;
    text-align: center;
    font-size: 17px;
  }
  .pair {
    position: relative;
    display: grid;
    grid-template-columns: 1fr min(76px, 21cqw) 1fr;
    align-items: center;
  }
  .pair::before {
    content: '';
    position: absolute;
    inset: calc(50% - var(--row) / 2) 0 auto;
    height: var(--row);
    border-radius: 10px;
    background: var(--tk-soft);
  }
  .gap {
    position: relative;
    display: grid;
    place-items: center;
    height: calc(var(--row) * 5);
  }
  .gap i {
    position: absolute;
    width: 10px;
    border-radius: 5px;
    background: var(--tk-accent);
  }
  .gap b {
    position: relative;
    text-align: center;
    padding: 4px min(8px, 1.5cqw);
    border-radius: 8px;
    background: var(--tk-ink);
    color: var(--tk-surface);
    font-size: min(14px, 5.6cqw);
    line-height: 1.2;
  }
</style>
