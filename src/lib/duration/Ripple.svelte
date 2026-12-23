<script lang="ts">
  import { focusQuietly, slider } from '../core/gestures'
  import { cueChange } from '../core/feedback.svelte'
  import { brief, clamp, human } from '../core/time'

  let { value = $bindable(1500), max = 7200 }: { value?: number; max?: number } = $props()

  // Radius is time. Drag out from the middle with one finger, or spread two.
  const R = 140
  const R0 = 24
  const radius = (sec: number) => R0 + (clamp(sec, 0, max) / max) * (R - R0)
  const rings = $derived(Array.from({ length: max / 600 }, (_, i) => (i + 1) * 600))
  let el: SVGSVGElement
  const fingers = new Map<number, { x: number; y: number }>()
  let from = 0
  let base = 0
  let held = $state(false)

  function set(next: number) {
    cueChange(value, next, 3600)
    value = next
  }
  function reach() {
    const r = el.getBoundingClientRect()
    const k = 300 / r.width
    const [a, b] = [...fingers.values()]
    return b ? (Math.hypot(a.x - b.x, a.y - b.y) / 2) * k : Math.hypot(a.x - r.left - r.width / 2, a.y - r.top - r.height / 2) * k
  }
  function anchor() {
    if (!fingers.size) return
    from = reach()
    base = radius(value)
  }
  function down(e: PointerEvent) {
    if (e.button !== 0 || fingers.size > 1) return
    e.preventDefault()
    el.setPointerCapture(e.pointerId)
    focusQuietly(el)
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    held = true
    anchor()
  }
  function move(e: PointerEvent) {
    if (!fingers.has(e.pointerId)) return
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const sec = ((base + reach() - from - R0) / (R - R0)) * max
    set(clamp(Math.round(sec / 60) * 60, 0, max))
  }
  function up(e: PointerEvent) {
    fingers.delete(e.pointerId)
    held = fingers.size > 0
    anchor()
  }
</script>

<svg
  bind:this={el}
  class={['tk', { held }]}
  viewBox="0 0 300 300"
  {...slider({ label: 'Duration ripple', value, min: 0, max, text: human(value), step: 60, big: 600, set })}
  onpointerdown={down}
  onpointermove={move}
  onpointerup={up}
  onpointercancel={up}
>
  <circle cx="150" cy="150" r={R + 6} fill="var(--tk-surface)" />
  <circle cx="150" cy="150" r={radius(value)} class="fill" />
  {#each rings as s (s)}
    <circle cx="150" cy="150" r={radius(s)} class={['ring', { in: s <= value, hour: s % 3600 === 0 }]} />
  {/each}
  {#each rings.filter((s) => s % 1800 === 0) as s (s)}
    <text x="150" y={150 + radius(s) - 9} class={['mark', { in: s <= value }]}>{human(s)}</text>
  {/each}
  <text x="150" y="150" class="num">{brief(value)}</text>
</svg>

<style>
  svg {
    width: 290px;
    touch-action: none;
    border-radius: 50% !important;
  }
  .fill {
    fill: var(--tk-accent);
  }
  .ring {
    fill: none;
    stroke: var(--tk-line);
    stroke-width: 1;
  }
  .ring.in {
    stroke: color-mix(in oklab, var(--tk-on-accent) 45%, transparent);
  }
  .ring.hour {
    stroke-width: 3;
  }
  .num {
    font-size: 28px;
    font-weight: 750;
    paint-order: stroke;
    stroke: var(--tk-accent);
    stroke-width: 10;
    fill: var(--tk-on-accent);
  }
  .mark {
    font-size: 13px;
    paint-order: stroke;
    stroke: var(--tk-surface);
    stroke-width: 6;
  }
  .mark.in {
    fill: var(--tk-on-accent);
    stroke: var(--tk-accent);
  }
</style>
