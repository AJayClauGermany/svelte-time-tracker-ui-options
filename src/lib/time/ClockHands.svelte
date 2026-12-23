<script lang="ts">
  import { angleAt, drag, slider } from '../core/gestures'
  import { cueChange } from '../core/feedback.svelte'
  import { clock, clockParts, delta, mod, polar, turn, wedge } from '../core/time'

  let { value = $bindable(540), hour12 = true }: { value?: number; hour12?: boolean } = $props()

  let grabbed = $state<'hour' | 'minute' | null>(null)
  let from = $state(0)
  let raw = 0
  let moved = $state(0)
  let last = 0

  const minuteAngle = $derived((value % 60) * 6)
  const hourAngle = $derived((value % 720) / 2)
  const night = $derived(value < 360 || value >= 1140)
  const now = $derived(clockParts(value, hour12))

  function set(next: number) {
    next = mod(next, 1440)
    cueChange(value, next)
    value = next
  }
  // The area the grabbed hand has swept since the press.
  const swept = $derived.by(() => {
    if (!grabbed || !moved) return ''
    const per = grabbed === 'minute' ? 6 : 0.5
    const a = grabbed === 'minute' ? (from % 60) * 6 : (from % 720) / 2
    const by = Math.max(-359.9, Math.min(359.9, moved * per))
    return by > 0 ? wedge(150, 150, grabbed === 'minute' ? 112 : 70, a, a + by) : wedge(150, 150, grabbed === 'minute' ? 112 : 70, a + by, a)
  })
</script>

<svg
  class={['tk', { night }]}
  viewBox="0 0 300 300"
  {...slider({ label: 'Clock hands', value, min: 0, max: 1439, text: clock(value, hour12), step: 1, big: 60, wrap: true, set })}
  {@attach drag({
    start: (p) => {
      const a = angleAt(p, 150, 150)
      const r = Math.hypot(p.x - 150, p.y - 150)
      const toMinute = Math.abs(turn(a, minuteAngle))
      const toHour = Math.abs(turn(a, hourAngle))
      // Past the hour hand's tip only the minute hand can be meant.
      grabbed = r > 88 || toMinute <= toHour ? 'minute' : 'hour'
      from = raw = value
      moved = 0
      last = a
    },
    move: (p) => {
      const a = angleAt(p, 150, 150)
      raw += turn(last, a) / (grabbed === 'minute' ? 6 : 0.5)
      last = a
      const next = grabbed === 'minute' ? Math.round(raw) : Math.round(raw / 5) * 5
      moved = next - from
      set(next)
    },
    end: () => (grabbed = null),
  })}
>
  <circle class="face" cx="150" cy="150" r="140" />
  {#each { length: 60 } as _, i}
    {const a = $derived(polar(150, 150, 134, i * 6))}
    {const b = $derived(polar(150, 150, i % 5 ? 128 : 118, i * 6))}
    <line class={['tick', { hour: i % 5 === 0 }]} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
  {/each}
  {#each [12, 3, 6, 9] as h}
    {const p = $derived(polar(150, 150, 100, h * 30))}
    <text x={p.x} y={p.y}>{hour12 ? h : now.pm ? (h === 12 ? 12 : h + 12) : h === 12 ? 0 : h}</text>
  {/each}
  <path class="swept" d={swept} />
  <text class="note" x="150" y="196">{grabbed && moved ? delta(moved * 60) : night ? 'night' : now.pm ? 'afternoon' : 'morning'}</text>
  <line class={['h', { on: grabbed === 'hour' }]} x1="150" y1="150" x2="150" y2="82" transform="rotate({hourAngle} 150 150)" />
  <line class={['m', { on: grabbed === 'minute' }]} x1="150" y1="150" x2="150" y2="40" transform="rotate({minuteAngle} 150 150)" />
  <circle cx="150" cy="150" r="8" fill="var(--hand)" />
</svg>

<style>
  svg {
    width: 290px;
    border-radius: 50%;
    --face: #fff;
    --hand: #15161a;
  }
  .night {
    --face: #15182b;
    --hand: #f4f3ef;
  }
  .face {
    fill: var(--face);
    transition: fill 0.4s;
  }
  .tick {
    stroke: var(--hand);
    stroke-width: 1.5;
    opacity: 0.5;
  }
  .tick.hour {
    stroke-width: 5;
    opacity: 1;
  }
  text {
    font-size: 24px;
    fill: var(--hand);
  }
  .note {
    font-size: 15px;
    opacity: 0.8;
  }
  .h,
  .m {
    stroke: var(--hand);
    stroke-linecap: round;
  }
  .h {
    stroke-width: 12;
  }
  .m {
    stroke-width: 7;
  }
  .on {
    stroke: var(--tk-accent);
  }
  .swept {
    fill: var(--tk-accent);
    opacity: 0.25;
  }
</style>
