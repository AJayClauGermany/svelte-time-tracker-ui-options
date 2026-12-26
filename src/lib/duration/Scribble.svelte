<script lang="ts">
  import { drag, slider } from '../core/gestures'
  import { cueChange } from '../core/feedback.svelte'
  import { clamp, human } from '../core/time'

  let { value = $bindable(1500), max = 10800 }: { value?: number; max?: number } = $props()

  // The length of the line is the length of time, whatever shape it is.
  const PER = 9 // units of line to a minute
  type P = { x: number; y: number }
  let line = $state.raw<P[]>([])
  let drawn = $state(0)
  let going = $state(false)

  const step = (a: P, b: P) => Math.hypot(b.x - a.x, b.y - a.y)
  const reach = (pts: P[]) => pts.reduce((s, p, i) => (i ? s + step(pts[i - 1], p) : 0), 0)
  /** Cut a line to a length. */
  function trim(pts: P[], len: number) {
    const out = pts.slice(0, 1)
    let s = 0
    for (let i = 1; i < pts.length; i++) {
      const d = step(pts[i - 1], pts[i])
      if (s + d >= len) {
        const f = d ? (len - s) / d : 0
        out.push({ x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * f, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * f })
        break
      }
      out.push(pts[i])
      s += d
    }
    return out
  }
  /** Loops like joined-up handwriting, for a value that came from somewhere else. */
  function doodle(len: number) {
    const r = 32
    const on = Math.min(44, 200 / (len / 200)) / (Math.PI * 2)
    const pts: P[] = []
    // Each step is at least 5 units long, so this many always reach the end.
    for (let i = 0; i <= len / 5 + 1; i++) pts.push({ x: 44 + i * 0.2 * on + r * Math.sin(i * 0.2), y: 110 + r * 1.2 * Math.cos(i * 0.2) })
    return trim(pts, len)
  }
  $effect.pre(() => {
    if (going || value === drawn) return
    const len = (value / 60) * PER
    // Shorter: rub out from the end. Longer: there is no knowing where it would have gone, so doodle.
    line = value < drawn && line.length > 1 ? trim(line, len) : doodle(len)
    drawn = value
  })
  const d = $derived(line.length ? `M${line.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}` : '')
  const tip = $derived(line.at(-1))
  const minutes = $derived(value / 60)

  function set(sec: number) {
    cueChange(value, sec, 300)
    value = sec
  }
  function add(p: P) {
    const prev = line.at(-1)
    if (!prev) return (line = [p])
    if (step(prev, p) < 2.5) return
    const next = trim([...line, p], (max / 60) * PER)
    line = next
    const sec = clamp(Math.round(reach(next) / PER) * 60, 0, max)
    if (sec !== value) set(sec)
    drawn = value
  }
</script>

<div class="tk pad">
  <svg
    viewBox="0 0 300 220"
    {...slider({ label: 'Line length', value, min: 0, max, text: human(value), step: 60, big: 300, set })}
    {@attach drag({
      start: (p) => {
        going = true
        // Pick the line up at its end, or start a new one anywhere else.
        if (!tip || Math.hypot(tip.x - p.x, tip.y - p.y) > 26) {
          line = [{ x: p.x, y: p.y }]
          set(0)
        }
      },
      move: (p) => add({ x: clamp(p.x, 6, 294), y: clamp(p.y, 6, 214) }),
      end: () => {
        going = false
        drawn = value
      },
    })}
  >
    <rect width="300" height="220" rx="16" fill="var(--tk-surface)" />
    <path {d} class="line" />
    <!-- A notch every five minutes and a gap every hour, whatever the shape -->
    {#if minutes >= 5}<path {d} class="beads" stroke-dasharray="0.1 {5 * PER - 0.1}" stroke-dashoffset={0.05} />{/if}
    {#if tip}
      <circle cx={tip.x} cy={tip.y} r="13" class="tip" />
      {#if !going}<path d="M{tip.x - 5} {tip.y}h10M{tip.x} {tip.y - 5}v10" class="plus" />{/if}
    {/if}
    {#if !value && !going}<text x="150" y="110">Draw a line. Any line.</text>{/if}
  </svg>
  <p><b>{human(value)}</b> <span>{going ? 'dots are five minutes' : 'carry on from the end, or start again'}</span></p>
</div>

<style>
  .pad {
    width: 320px;
  }
  svg {
    cursor: crosshair !important;
  }
  path {
    fill: none;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .line {
    stroke: var(--tk-accent);
    stroke-width: 9;
  }
  .beads {
    stroke: var(--tk-on-accent);
    stroke-width: 5;
  }
  .tip {
    fill: var(--tk-ink);
  }
  .plus {
    stroke: var(--tk-surface);
    stroke-width: 2.5;
  }
  text {
    font-size: 17px;
    opacity: 0.6;
  }
  p {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
    margin: 8px 0 0;
  }
  b {
    font-size: 24px;
    white-space: nowrap;
  }
  span {
    font-size: 14px;
    line-height: 1.25;
    text-align: right;
    color: var(--tk-dim);
  }
</style>
