<script lang="ts">
  import { drag, slider } from '../core/gestures'
  import { cue, cueChange } from '../core/feedback.svelte'
  import { brief, clamp, human } from '../core/time'

  let { value = $bindable(1500), max = 86400 }: { value?: number; max?: number } = $props()

  // Pull sideways and hold. How far you pull sets how fast the time runs, not how much it changes.
  let pull = $state(0)
  let raw = 0
  let raf = 0
  let prev = 0
  /** Seconds of duration per second of holding. */
  const speed = $derived(Math.sign(pull) * Math.abs(pull) ** 2.4 * 2400 + Math.sign(pull) * 110)
  const grain = $derived(Math.abs(pull) > 0.75 ? 900 : Math.abs(pull) > 0.45 ? 300 : 60)

  function set(next: number) {
    next = clamp(next, 0, max)
    if (next !== value) cueChange(value, next, 3600)
    value = next
  }
  function run(t: number) {
    const dt = Math.min(0.05, (t - prev) / 1000)
    prev = t
    if (Math.abs(pull) > 0.08) {
      raw = clamp(raw + speed * dt, 0, max)
      set(Math.round(raw / grain) * grain)
    }
    raf = requestAnimationFrame(run)
  }
  $effect(() => () => cancelAnimationFrame(raf))
</script>

<svg
  class={['tk', { held: pull !== 0 }]}
  viewBox="0 0 220 180"
  {...slider({ label: 'Duration', value, min: 0, max, text: human(value), step: 60, big: 900, set })}
  {@attach drag({
    start: () => {
      raw = value
      prev = performance.now()
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(run)
    },
    move: (p) => (pull = clamp(p.dx / 80, -1, 1)),
    end: (p, moved) => {
      cancelAnimationFrame(raf)
      if (!moved) set((Math.round(value / 60) + (p.x > 110 ? 1 : -1)) * 60)
      else cue('press')
      pull = 0
    },
  })}
>
  <text x="110" y="34" class="num">{brief(value)}</text>
  <text x="110" y="66" class="sub">{pull ? `${pull > 0 ? '+' : '−'}${human(grain)} a click` : 'pull and hold'}</text>
  <rect x="6" y="88" width="208" height="72" rx="36" fill="var(--tk-surface)" />
  <!-- Chevrons light up one by one as the pull gets stronger. -->
  {#each [-3, -2, -1, 1, 2, 3] as c}
    <path d="M{110 + c * 20 + Math.sign(c) * 22} 113l{Math.sign(c) * 10} 11l{-Math.sign(c) * 10} 11" class={['chev', { on: pull * Math.sign(c) > (Math.abs(c) - 0.6) * 0.3 }]} />
  {/each}
  <!-- The knob stretches toward the pull. -->
  <ellipse class="knob" cx={110 + pull * 62} cy="124" rx={27 + Math.abs(pull) * 9} ry={27 - Math.abs(pull) * 5} />
</svg>

<style>
  svg {
    width: 250px;
  }
  .num {
    font-size: 48px;
    font-weight: 750;
  }
  .sub {
    font-size: 15px;
    opacity: 0.7;
  }
  .chev {
    fill: none;
    stroke: var(--tk-line);
    stroke-width: 4;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .chev.on {
    stroke: var(--tk-accent);
  }
  .knob {
    fill: var(--tk-accent);
  }
  svg:not(.held) .knob {
    transition: cx 0.45s cubic-bezier(0.2, 2.4, 0.4, 1), rx 0.2s, ry 0.2s;
  }
</style>
