<script lang="ts">
  import { angleAt, drag, slider } from '../core/gestures'
  import { cueChange } from '../core/feedback.svelte'
  import { arc, clock, human, mod, polar, span, turn } from '../core/time'

  let {
    start = $bindable(540), end = $bindable(1050), hour12 = true, step = 15,
  }: { start?: number; end?: number; hour12?: boolean; step?: number } = $props()

  // A full day on one ring, midnight at the top, so ranges past midnight need no special case.
  const C = 150
  const R = 118
  let held = $state<'start' | 'end' | 'both' | null>(null)
  let rawA = 0
  let rawB = 0
  let last = 0
  const len = $derived(span(start, end))
  const a = $derived(polar(C, C, R, start / 4))
  const b = $derived(polar(C, C, R, end / 4))
  const snap = (n: number) => mod(Math.round(n / step) * step, 1440)

  function set(s: number, e: number) {
    s = snap(s)
    e = snap(e)
    if (s === start && e === end) return
    if (s !== start) cueChange(start, s)
    else cueChange(end, e)
    start = s
    end = e
  }
</script>

<svg
  class="tk"
  viewBox="0 0 300 300"
  role="group"
  aria-label="From {clock(start, hour12)} to {clock(end, hour12)}, {human(len * 60)}"
  {@attach drag({
    start: (p) => {
      const r = Math.hypot(p.x - C, p.y - C)
      if (r < 84) return false
      const da = Math.hypot(p.x - a.x, p.y - a.y)
      const db = Math.hypot(p.x - b.x, p.y - b.y)
      last = angleAt(p, C, C)
      rawA = start
      rawB = end
      if (Math.min(da, db) < 28) held = da < db ? 'start' : 'end'
      else if (span(start, last * 4) < len) held = 'both'
      else return false
    },
    move: (p) => {
      const ang = angleAt(p, C, C)
      const by = turn(last, ang) * 4
      last = ang
      if (held !== 'end') rawA += by
      if (held !== 'start') rawB += by
      if (held === 'both') {
        const s = snap(rawA)
        set(s, s + len)
      } else set(rawA, rawB)
    },
    end: () => (held = null),
  })}
>
  <circle cx={C} cy={C} r={R} class="rail" />
  <path d={arc(C, C, R, start / 4, start / 4 + len / 4)} class={['arc', { held: held === 'both' }]} />
  <!-- Grip lines along the arc: this part can be dragged too -->
  {#each { length: Math.floor(len / 15) } as _, i}
    {const m = $derived(start + 8 + i * 15)}
    {const p = $derived(polar(C, C, R - 7, m / 4))}
    {const q = $derived(polar(C, C, R + 7, m / 4))}
    <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} class="grip" />
  {/each}
  {#each { length: 24 } as _, h}
    {const p = $derived(polar(C, C, h % 6 ? 88 : 82, h * 15))}
    {#if h % 6 === 0}
      <text x={p.x} y={p.y} class="h">{hour12 ? ['12a', '6a', '12p', '6p'][h / 6] : h}</text>
    {:else}<circle cx={p.x} cy={p.y} r={h % 3 ? 1.2 : 2.2} fill="var(--tk-ink)" />{/if}
  {/each}
  <text x={C} y="140" class="len">{human(len * 60)}</text>
  <text x={C} y="166" class="sub">{clock(start, hour12)} –</text>
  <text x={C} y="185" class="sub">{clock(end, hour12)}</text>
  <g {...slider({ label: 'Start', value: start, min: 0, max: 1439, text: clock(start, hour12), step, big: 60, wrap: true, set: (v) => set(v, end) })}>
    <circle cx={a.x} cy={a.y} r={held === 'start' ? 23 : 19} class="knob" />
    <path d="M{a.x - 4} {a.y - 7}L{a.x + 7} {a.y}L{a.x - 4} {a.y + 7}Z" class="icon" />
  </g>
  <g {...slider({ label: 'End', value: end, min: 0, max: 1439, text: clock(end, hour12), step, big: 60, wrap: true, set: (v) => set(start, v) })}>
    <circle cx={b.x} cy={b.y} r={held === 'end' ? 23 : 19} class="knob" />
    <rect x={b.x - 6} y={b.y - 6} width="12" height="12" rx="2" class="icon" />
  </g>
</svg>

<style>
  svg {
    width: 300px;
    border-radius: 50%;
  }
  .rail,
  .arc {
    fill: none;
    stroke-width: 38;
  }
  .rail {
    stroke: var(--tk-surface);
  }
  .arc {
    stroke: var(--tk-accent);
    stroke-linecap: round;
    cursor: grab;
  }
  .arc.held {
    stroke-width: 42;
  }
  .grip {
    stroke: var(--tk-on-accent);
    stroke-width: 1.5;
    opacity: 0.4;
    pointer-events: none;
  }
  .knob {
    fill: var(--tk-ink);
  }
  .icon {
    fill: var(--tk-surface);
  }
  .h {
    font-size: 14px;
  }
  .len {
    font-size: 24px;
    font-weight: 750;
  }
  .sub {
    font-size: 14px;
    font-weight: 500;
  }
</style>
