<script lang="ts">
  import { type Art } from '../core/art'
  import Draw from '../core/Draw.svelte'
  import { angleAt, drag, slider } from '../core/gestures'
  import { cueChange } from '../core/feedback.svelte'
  import { clamp, human, polar, turn, wedge } from '../core/time'
  import { rounds } from '../skins/scenes'

  let {
    value = $bindable(1500), hours = 4, skin = rounds.pizza,
  }: {
    value?: number
    /** How many whole ones there are. */
    hours?: number
    /** One of `rounds`, an emoji, a picture (cropped to a circle) or a drawing. */
    skin?: Art
  } = $props()

  // Twelve slices to a whole, so a quarter of it is a quarter of an hour.
  const id = $props.id()
  const max = $derived(hours * 3600)
  // The plate holds the last hour or part of one, and whole ones wait beside it.
  const whole = $derived(value > 0 && value % 3600 === 0 ? value / 3600 - 1 : Math.floor(value / 3600))
  const part = $derived(value - whole * 3600)
  const deg = $derived(part / 10)
  const slices = $derived(Array.from({ length: Math.ceil(deg / 30) }, (_, i) => ({ i, to: Math.min(deg, i * 30 + 30) })))
  let raw = 0
  let last = 0

  function set(next: number) {
    next = clamp(next, 0, max)
    cueChange(value, next, 900)
    value = next
  }
  const snap = (s: number) => Math.round(s / 300) * 300
</script>

<div class="tk slices">
  <svg
    viewBox="0 0 280 230"
    {...slider({ label: 'Slices, five minutes each', value, min: 0, max, text: human(value), step: 60, big: 900, set })}
    {@attach drag({
      start: (p) => {
        last = angleAt(p, 140, 115)
        raw = value
        // A press on the plate cuts right there; a press on the cut edge picks it up.
        if (Math.abs(turn(last, deg)) > 14 && Math.hypot(p.x - 140, p.y - 115) > 18) {
          raw = whole * 3600 + Math.ceil(last / 30) * 300
          set(raw)
          raw = whole * 3600 + last * 10
        }
      },
      move: (p) => {
        const a = angleAt(p, 140, 115)
        raw = clamp(raw + turn(last, a) * 10, 0, max)
        last = a
        if (p.px || p.py) set(snap(raw))
      },
    })}
  >
    <circle cx="140" cy="115" r="112" fill="var(--tk-surface)" />
    <g class="ghost"><Draw art={skin} x={40} y={15} w={200} /></g>
    {#each slices as s (s.i)}
      <!-- Pushed out a little along its own middle, so slices can be counted. -->
      {const out = $derived(polar(0, 0, 4, s.i * 30 + 15))}
      <clipPath id="{id}-{s.i}"><path d={wedge(140, 115, 100, s.i * 30, s.to)} /></clipPath>
      <g transform="translate({out.x} {out.y})"><g clip-path="url(#{id}-{s.i})"><Draw art={skin} x={40} y={15} w={200} cover /></g></g>
    {/each}
    {#each [0, 15, 30, 45] as m}
      {const p = $derived(polar(140, 115, 126, m * 6))}
      {#if m % 30}<text x={p.x} y={p.y} class="m">{m}</text>{/if}
    {/each}
  </svg>
  <div class="row">
    <output>{human(value)}</output>
    <div class="spare" role="group" aria-label="More hours">
      {#each { length: hours - 1 } as _, i}
        <button class={{ on: i < whole }} aria-label="{i + 1} whole beside the plate" aria-pressed={i < whole} onclick={() => set((i + 1 === whole ? i : i + 1) * 3600 + part)}>
          <svg viewBox="0 0 100 100" aria-hidden="true"><Draw art={skin} w={100} /></svg>
        </button>
      {/each}
    </div>
  </div>
</div>

<style>
  .slices {
    width: 290px;
  }
  .ghost {
    opacity: 0.14;
    filter: grayscale(1);
  }
  .m {
    font-size: 14px;
  }
  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 44px;
    margin-top: 12px;
  }
  output {
    font-size: 24px;
    font-weight: 750;
  }
  .spare {
    display: flex;
  }
  .spare button {
    width: 34px;
    padding: 6px 2px;
    opacity: 0.25;
    filter: grayscale(1);
  }
  .spare .on {
    opacity: 1;
    filter: none;
  }
</style>
