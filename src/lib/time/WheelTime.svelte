<script lang="ts">
  import { Detent } from 'svelte-detent'
  import { cueChange } from '../core/feedback.svelte'
  import { clockParts, pad } from '../core/time'

  let { value = $bindable(540), hour12 = true, step = 1 }: { value?: number; hour12?: boolean; step?: number } = $props()

  let width = $state(280)
  const size = $derived(width < 230 ? 32 : 44)
  const now = $derived(clockParts(value, hour12))
  const hours = $derived(hour12 ? [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] : Array.from({ length: 24 }, (_, i) => i))
  const minutes = $derived(Array.from({ length: 60 / step }, (_, i) => i * step))
  const shared = $derived({
    itemSize: size,
    visibleCount: 5,
    changeOn: 'tick' as const,
    indicator: { shape: 'none' as const },
    motionBlur: true,
    elasticRows: 0.4,
  })

  function set(next: number) {
    cueChange(value, next)
    value = next
  }
</script>

<div class="tk wheels" bind:clientWidth={width} style:--row="{size}px" style:--detent-font-size="{size * 0.62}px">
  <Detent
    {...shared}
    items={hours}
    loop
    label="Hour"
    value={now.h}
    getLabel={(h) => (hour12 ? String(h) : pad(h))}
    onChange={(h) => set((hour12 ? (h % 12) + (now.pm ? 12 : 0) : h) * 60 + now.m)}
  >
    {#snippet item(h)}{hour12 ? h : pad(h)}{/snippet}
  </Detent>
  <Detent
    {...shared}
    items={minutes}
    loop
    label="Minute"
    value={Math.floor(now.m / step) * step}
    getLabel={pad}
    onChange={(m) => set(now.h24 * 60 + m)}
  >
    {#snippet item(m)}{pad(m)}{/snippet}
  </Detent>
  {#if hour12}
    <Detent
      {...shared}
      items={['AM', 'PM']}
      label="Half of day"
      value={now.suffix}
      onChange={(s) => set((value % 720) + (s === 'PM' ? 720 : 0))}
    />
  {/if}
</div>

<style>
  .wheels {
    position: relative;
    display: flex;
    width: 280px;
    font-weight: 600;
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
</style>
