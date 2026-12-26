<script lang="ts">
  import type { Art } from '../core/art'
  import Draw from '../core/Draw.svelte'
  import { drag, slider, type DragPoint } from '../core/gestures'
  import { cueChange } from '../core/feedback.svelte'
  import { clamp, human } from '../core/time'

  let {
    value = $bindable(1500), hours = 6, skin,
  }: {
    value?: number
    hours?: number
    /** Draw each minute as this instead of a dot: one of `marks`, an emoji or a picture. */
    skin?: Art
  } = $props()

  const total = $derived(Math.round(value / 60))
  // 60 is shown as a full field rather than an empty one an hour further on.
  const h = $derived(Math.min(hours, total && total % 60 === 0 ? total / 60 - 1 : Math.floor(total / 60)))
  const lit = $derived(total - h * 60)

  function set(min: number) {
    const next = clamp(min, 0, hours * 60) * 60
    cueChange(value, next, 3600)
    value = next
  }
  function paint(p: DragPoint) {
    const row = clamp(Math.floor((p.y - 4) / 34), 0, 5)
    const col = clamp(Math.floor(p.x / 30 + 0.5), 0, 10)
    set(h * 60 + row * 10 + col)
  }
</script>

<div class="tk dots">
  <div class="hours" role="group" aria-label="Full hours">
    {#each { length: hours } as _, i}
      <button class={{ on: i < h }} aria-pressed={i < h} aria-label="{i + 1} full hours" onclick={() => set((i + 1 === h ? i : i + 1) * 60 + lit)}></button>
    {/each}
    <span>{h ? `${h} h +` : 'hours'}</span>
  </div>
  <svg
    viewBox="0 0 300 210"
    {...slider({ label: 'Minutes', value: total, min: 0, max: hours * 60, text: human(value), step: 1, big: 10, set })}
    {@attach drag({ start: paint, move: paint })}
  >
    {#each { length: 60 } as _, i}
      {#if skin && i < lit}<Draw art={skin} x={2 + (i % 10) * 30} y={8 + Math.floor(i / 10) * 34} w={26} />
      {:else}<circle cx={15 + (i % 10) * 30} cy={21 + Math.floor(i / 10) * 34} r={i < lit ? 12.5 : 5} class={{ on: i < lit, five: i % 5 === 4 }} />{/if}
    {/each}
  </svg>
  <output>{human(value)}</output>
</div>

<style>
  .dots {
    width: 290px;
  }
  .hours {
    display: flex;
    align-items: center;
    gap: 5px;
    margin-bottom: 10px;
    font-size: 15px;
    font-weight: 600;
  }
  .hours button {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    border: 2.5px solid var(--tk-line);
  }
  .hours button.on {
    background: var(--tk-ink);
    border-color: var(--tk-ink);
  }
  .hours span {
    margin-left: auto;
  }
  circle {
    fill: var(--tk-line);
    transition: r 0.16s cubic-bezier(0.3, 1.8, 0.5, 1);
  }
  circle.on {
    fill: var(--tk-accent);
  }
  circle.on.five {
    fill: var(--tk-ink);
  }
  output {
    display: block;
    text-align: center;
    margin-top: 6px;
    font-size: 24px;
    font-weight: 700;
  }
</style>
