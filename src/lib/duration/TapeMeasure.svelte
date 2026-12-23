<script lang="ts">
  import { drag, slider } from '../core/gestures'
  import { cue, cueChange } from '../core/feedback.svelte'
  import { brief, clamp, human } from '../core/time'

  let { value = $bindable(1500), max = 43200 }: { value?: number; max?: number } = $props()

  const PX = 7 // px of tape per minute
  let width = $state(320)
  let base = 0
  let stopReel: (() => void) | undefined
  const minutes = $derived(Math.round(value / 60))
  const mouth = 78
  // Marks between the case and the right edge. The number at the mouth is the length pulled out.
  const marks = $derived.by(() => {
    const out: { m: number; x: number }[] = []
    const lo = Math.max(0, Math.ceil(minutes - (width - mouth) / PX))
    for (let m = lo; m <= minutes; m++) out.push({ m, x: (minutes - m) * PX })
    return out
  })

  function set(next: number) {
    cueChange(value, next, 3600)
    value = next
  }
  function reel() {
    stopReel?.()
    let raf = 0
    const from = value
    const t0 = performance.now()
    const length = Math.min(700, 200 + from / 12)
    const run = (t: number) => {
      const k = clamp((t - t0) / length, 0, 1)
      const next = Math.round((from * (1 - k * k)) / 60) * 60
      if (next !== value) set(next)
      if (k < 1) raf = requestAnimationFrame(run)
      else cue('limit')
    }
    raf = requestAnimationFrame(run)
    stopReel = () => cancelAnimationFrame(raf)
  }
  $effect(() => () => stopReel?.())
</script>

<div class="tk tape" bind:clientWidth={width}>
  <output>{human(value)}</output>
  <div
    class="run"
    {...slider({ label: 'Tape length', value, min: 0, max, text: human(value), step: 60, big: 900, set })}
    {@attach drag({
      touch: 'pan-y',
      start: () => {
        stopReel?.()
        base = value
      },
      move: (p) => {
        const next = clamp(base + Math.round(p.dx / PX) * 60, 0, max)
        if (next !== value) set(next)
      },
    })}
  >
    <div class="blade" style:left="{mouth}px" style:width="{minutes * PX + 10}px">
      {#each marks as { m, x } (m)}
        <i style:left="{x}px" class={{ five: m % 5 === 0, hour: m % 60 === 0 }}></i>
        {#if m % 60 === 0 && m}<b style:left="{x}px">{m / 60}h</b>{:else if m % 10 === 0 && m}<span style:left="{x}px">{m % 60}</span>{/if}
      {/each}
      <em></em>
    </div>
  </div>
  <button class="case" onclick={reel} aria-label="Reel the tape back in"><span>{brief(value)}</span></button>
  <p>Pull right for longer. Press the case to reel it in.</p>
</div>

<style>
  .tape {
    position: relative;
    width: 340px;
  }
  output {
    display: block;
    text-align: right;
    font-size: min(38px, 12cqw);
    font-weight: 700;
    margin-bottom: 26px;
  }
  .run {
    position: relative;
    height: 96px;
    overflow: hidden;
  }
  .blade {
    position: absolute;
    bottom: 6px;
    height: 54px;
    background: #ffd21f;
    border-radius: 0 3px 3px 0;
    color: #15161a;
  }
  i {
    position: absolute;
    top: 0;
    width: 1.5px;
    height: 11px;
    background: currentColor;
  }
  .five {
    height: 19px;
  }
  .hour {
    height: 100%;
    width: 2.5px;
    background: #d3261a;
  }
  .blade span,
  b {
    position: absolute;
    top: 21px;
    transform: translateX(-50%);
    font-size: 16px;
    font-weight: 650;
  }
  b {
    font-size: 19px;
    color: #fff;
    background: #d3261a;
    padding: 0 6px;
    border-radius: 4px;
    z-index: 1;
  }
  em {
    position: absolute;
    right: -4px;
    top: -4px;
    width: 9px;
    height: 68px;
    background: #8b8f99;
    border-radius: 2px;
  }
  .case {
    position: absolute;
    left: 0;
    top: calc(min(38px, 12cqw) * 1.2 + 20px);
    width: 84px;
    height: 100px;
    border-radius: 26px 12px 8px 12px !important;
    background: var(--tk-ink) !important;
    color: var(--tk-surface) !important;
    font-weight: 700 !important;
    font-size: 15px !important;
    white-space: nowrap;
  }
  .case span {
    display: grid;
    place-items: center;
    width: 62px;
    height: 62px;
    margin: auto;
    border-radius: 50%;
    border: 3px solid color-mix(in oklab, var(--tk-surface) 30%, transparent);
  }
  .case:active span {
    background: var(--tk-accent);
    color: var(--tk-on-accent);
  }
  p {
    margin: 14px 0 0;
    font-size: 14px;
    color: var(--tk-dim);
  }
</style>
