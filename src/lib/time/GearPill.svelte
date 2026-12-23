<script lang="ts">
  import { drag, slider } from '../core/gestures'
  import { cue, cueChange } from '../core/feedback.svelte'
  import { clock, delta, mod } from '../core/time'

  let { value = $bindable(540), hour12 = true }: { value?: number; hour12?: boolean } = $props()

  // Slide sideways to change; how far the finger is above or below the pill picks the gear.
  const gears = [1, 5, 15, 60]
  let gear = $state(-1)
  let shift = $state(0)
  let raw = 0
  let from = 0
  let total = $state(0)

  function set(next: number) {
    next = mod(next, 1440)
    cueChange(value, next)
    value = next
  }
</script>

<div class={['tk gear', { held: gear >= 0 }]}>
  <div class="gears" aria-hidden="true">
    {#each gears as g, i}<span class={{ on: gear === i }}>{g === 60 ? '1 h' : `${g} min`}</span>{/each}
  </div>
  <div
    class="pill"
    style:--shift="{shift}px"
    {...slider({ label: 'Time', value, min: 0, max: 1439, text: clock(value, hour12), step: 1, big: 60, wrap: true, set })}
    {@attach drag({
      start: () => {
        gear = 0
        raw = from = value
        total = 0
      },
      move: (p) => {
        const g = Math.min(3, Math.floor(Math.max(0, Math.abs(p.dy) - 14) / 34))
        if (g !== gear) {
          cue('press')
          gear = g
          raw = from + total
        }
        shift += p.mx
        raw += (p.mx / 11) * gears[g]
        total = Math.round((raw - from) / gears[g]) * gears[g]
        // In a coarse gear, land on round times: quarters and hours rather than 7:03, 7:18.
        const land = g ? Math.round((from + total) / gears[g]) * gears[g] : from + total
        total = land - from
        set(land)
      },
      end: () => (gear = -1),
    })}
  >
    {clock(value, hour12)}
  </div>
  <p>{gear >= 0 ? delta(total * 60) : 'Slide. Pull away for bigger steps.'}</p>
</div>

<style>
  .gear {
    width: 230px;
    text-align: center;
  }
  .gears {
    display: flex;
    justify-content: space-between;
    margin-bottom: 10px;
    font-size: min(14px, 7cqw);
    font-weight: 600;
    opacity: 0.6;
    transition: opacity 0.2s;
  }
  .held .gears {
    opacity: 1;
  }
  .gears span {
    padding: 3px min(8px, 2cqw);
    white-space: nowrap;
    border-radius: 12px;
  }
  .gears .on {
    background: var(--tk-ink);
    color: var(--tk-surface);
  }
  .pill {
    height: 52px;
    line-height: 52px;
    border-radius: 26px;
    font-size: 24px;
    font-weight: 700;
    color: var(--tk-on-accent);
    background:
      repeating-linear-gradient(90deg, transparent 0 9.5px, color-mix(in oklab, var(--tk-on-accent) 45%, transparent) 9.5px 11px) var(--shift) 100% / auto 9px repeat-x,
      var(--tk-accent);
    transition: scale 0.15s;
    overflow: hidden;
  }
  .held .pill {
    scale: 1.04;
  }
  p {
    margin: 10px 0 0;
    font-size: 14px;
    color: var(--tk-dim);
  }
</style>
