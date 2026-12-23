<script lang="ts">
  import { drag, slider } from '../core/gestures'
  import { cueChange } from '../core/feedback.svelte'
  import { clamp, clock, human, mod, span } from '../core/time'

  let {
    start = $bindable(540), end = $bindable(1050), hour12 = true, step = 15,
  }: { start?: number; end?: number; hour12?: boolean; step?: number } = $props()

  // A band between two pegs. It thins as it stretches, so long and short read at a glance.
  const X = (m: number) => 20 + (m / 1440) * 280
  let held = $state<'start' | 'end' | 'both' | null>(null)
  let s0 = 0
  let e0 = 0
  let wobble = $state(0)
  const len = $derived(span(start, end))
  const wraps = $derived(start + len > 1440)
  const fat = $derived(clamp(46 * Math.sqrt(60 / (len + 60)), 8, 46))
  const snap = (n: number) => Math.round(n / step) * step

  function set(s: number, e: number) {
    s = mod(snap(s), 1440)
    e = mod(snap(e), 1440)
    if (s === start && e === end) return
    if (s !== start) cueChange(start, s)
    else cueChange(end, e)
    start = s
    end = e
  }
  // Bubbles sit on opposite sides when the pegs are close.
  const close = $derived(Math.abs(X(end) - X(start)) < 86)
  const band = (a: number, b: number) => {
    const m = (a + b) / 2
    const sag = wobble * Math.min(26, (b - a) / 5)
    return `M${a} 100Q${m} ${100 + sag} ${b} 100`
  }
  const tag = (m: number) => clamp(X(m), 46, 274)
</script>

<svg
  class="tk"
  viewBox="0 0 320 200"
  role="group"
  aria-label="From {clock(start, hour12)} to {clock(end, hour12)}, {human(len * 60)}"
  {@attach drag({
    start: (p) => {
      const da = Math.abs(p.x - X(start))
      const db = Math.abs(p.x - X(end))
      s0 = start
      e0 = end
      if (Math.min(da, db) < 24) held = da < db || (da === db && p.x < X(start)) ? 'start' : 'end'
      else if (wraps ? p.x > X(start) || p.x < X(end) : p.x > X(start) && p.x < X(end)) held = 'both'
      else {
        // Outside the band: the nearer peg comes to the finger.
        held = da < db ? 'start' : 'end'
        const m = clamp(((p.x - 20) / 280) * 1440, 0, 1439)
        if (held === 'start') s0 = m
        else e0 = m
      }
    },
    move: (p) => {
      const by = (p.dx / 280) * 1440
      if (held === 'both') {
        const s = snap(s0 + by)
        set(s, s + len)
      } else if (held === 'start') set(clamp(s0 + by, 0, wraps ? 1439 : end - step), end)
      else set(start, clamp(e0 + by, wraps ? 0 : start + step, 1439))
      wobble = clamp(p.my / 6 + p.mx / 10, -1, 1)
    },
    end: () => {
      held = null
      wobble = 0
    },
  })}
>
  <rect x="20" y="94" width="280" height="12" rx="6" fill="var(--tk-surface)" />
  {#each { length: 9 } as _, i}
    <line x1={X(i * 180)} x2={X(i * 180)} y1="122" y2={i % 2 ? 128 : 134} class="tick" />
    {#if i % 2 === 0}<text x={X(i * 180)} y="146" class="h">{hour12 ? ['12a', '6a', '12p', '6p', '12a'][i / 2] : i * 3}</text>{/if}
  {/each}
  <g class={['band', { held }]} style:stroke-width={fat}>
    {#if wraps}
      <path d="M{X(start)} 100H300" /><path d="M20 100H{X(end)}" />
    {:else}<path d={band(X(start), X(end))} />{/if}
  </g>
  {#each [{ k: 'start', at: start, up: true }, { k: 'end', at: end, up: !close }] as g (g.k)}
    <g {...slider({ label: g.k === 'start' ? 'Start' : 'End', value: g.at, min: 0, max: 1439, text: clock(g.at, hour12), step, big: 60, wrap: true, set: (v) => (g.k === 'start' ? set(v, end) : set(start, v)) })}>
      <circle cx={X(g.at)} cy="100" r={held === g.k ? 18 : 15} class="peg" />
      <circle cx={X(g.at)} cy="100" r="5" fill="var(--tk-surface)" />
      <line x1={X(g.at)} x2={X(g.at)} y1={g.up ? 82 : 118} y2={g.up ? 64 : 160} class="stalk" />
      <rect x={tag(g.at) - 44} y={g.up ? 36 : 158} width="88" height="30" rx="15" class="peg" />
      <text x={tag(g.at)} y={g.up ? 52 : 174} class="t">{clock(g.at, hour12)}</text>
    </g>
  {/each}
  <text x="160" y="14" class="len">{human(len * 60)}</text>
</svg>

<style>
  svg {
    width: 340px;
  }
  .band {
    fill: none;
    stroke: var(--tk-accent);
    stroke-linecap: round;
  }
  .band:not(.held) path {
    transition: d 0.5s cubic-bezier(0.2, 3, 0.4, 1);
  }
  .peg {
    fill: var(--tk-ink);
  }
  .stalk,
  .tick {
    stroke: var(--tk-ink);
    stroke-width: 2;
  }
  .tick {
    opacity: 0.4;
  }
  .h {
    font-size: 13px;
    font-weight: 500;
  }
  .t {
    fill: var(--tk-surface);
    font-size: 15px;
  }
  .len {
    font-size: 25px;
    font-weight: 750;
  }
</style>
