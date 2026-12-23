<script lang="ts">
  import { Detent } from 'svelte-detent'
  import { cueChange } from '../core/feedback.svelte'
  import { pad } from '../core/time'

  let { value = $bindable(1500) }: { value?: number } = $props()

  let width = $state(300)
  const size = $derived(width < 230 ? 32 : 44)
  const units = $derived([
    { name: 'Hours', short: 'h', by: 3600, n: 24, at: Math.floor(value / 3600) % 24 },
    { name: 'Minutes', short: 'min', by: 60, n: 60, at: Math.floor(value / 60) % 60 },
    { name: 'Seconds', short: 's', by: 1, n: 60, at: value % 60 },
  ])
  const range = (n: number) => Array.from({ length: n }, (_, i) => i)

  function set(next: number) {
    cueChange(value, next, 3600)
    value = next
  }
</script>

<div class="tk wheels" bind:clientWidth={width} style:--row="{size}px" style:--detent-font-size="{size * 0.6}px">
  {#each units as u (u.by)}
    <div class="unit">
      <Detent
        items={range(u.n)}
        value={u.at}
        loop={u.by < 3600}
        label={u.name}
        itemSize={size}
        visibleCount={5}
        changeOn="tick"
        indicator={{ shape: 'none' }}
        elasticRows={0.4}
        motionBlur
        onChange={(n) => set(value + (n - u.at) * u.by)}
      >
        {#snippet item(n)}{u.by === 3600 ? n : pad(n)}{/snippet}
      </Detent>
      <span aria-hidden="true">{u.short}</span>
    </div>
  {/each}
</div>

<style>
  .wheels {
    position: relative;
    display: flex;
    width: 310px;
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
  .unit {
    position: relative;
    flex: 1;
    min-width: 0;
    padding-right: 26px;
  }
  span {
    position: absolute;
    right: 4px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 14px;
    pointer-events: none;
    color: var(--tk-dim);
  }
</style>
