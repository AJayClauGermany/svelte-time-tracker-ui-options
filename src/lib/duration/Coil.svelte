<script lang="ts">
  import { angleAt, drag, slider } from '../core/gestures'
  import { cueChange } from '../core/feedback.svelte'
  import { brief, clamp, human, polar, turn } from '../core/time'

  let { value = $bindable(1500), max = 14400 }: { value?: number; max?: number } = $props()

  // One loop of the coil is one hour; each loop runs outside the last.
  const loops = $derived(Math.ceil(max / 3600))
  const radius = (deg: number) => 52 + (deg / 360) * (92 / loops)
  const at = (deg: number) => polar(150, 150, radius(deg), deg)
  function path(deg: number) {
    let d = ''
    for (let a = 0; a < deg; a += 5) d += `${d ? 'L' : 'M'}${at(a).x.toFixed(1)} ${at(a).y.toFixed(1)}`
    const e = at(deg)
    return `${d || 'M'}${d ? 'L' : ''}${e.x.toFixed(1)} ${e.y.toFixed(1)}`
  }
  const deg = $derived(clamp(value, 0, max) / 10)
  const end = $derived(at(deg))
  let raw = 0
  let last = 0

  function set(next: number) {
    cueChange(value, next, 3600)
    value = next
  }
</script>

<svg
  class="tk"
  viewBox="0 0 300 300"
  {...slider({ label: 'Duration coil, one loop per hour', value, min: 0, max, text: human(value), step: 60, big: 900, set })}
  {@attach drag({
    start: (p) => {
      raw = Math.min(value, max)
      last = angleAt(p, 150, 150)
      // Pressing on the coil itself jumps there; pressing anywhere else just turns it.
      const r = Math.hypot(p.x - 150, p.y - 150)
      const loop = Math.round((r - radius(last)) / (92 / loops))
      if (Math.hypot(p.x - end.x, p.y - end.y) > 26 && loop >= 0 && loop < loops && r < 160) {
        raw = (loop * 360 + last) * 10
        set(clamp(Math.round(raw / 60) * 60, 0, max))
      }
    },
    move: (p) => {
      const a = angleAt(p, 150, 150)
      raw = clamp(raw + turn(last, a) * 10, 0, max)
      last = a
      set(Math.round(raw / 60) * 60)
    },
  })}
>
  <path d={path(loops * 360)} class="rail" style:stroke-width={70 / loops} />
  <path d={path(deg)} class="fill" style:stroke-width={70 / loops} />
  {#each [0, 15, 30, 45] as m}
    {const p = $derived(polar(150, 150, 38, m * 6))}
    <text x={p.x} y={p.y} class="m">{m}</text>
  {/each}
  <circle cx={end.x} cy={end.y} r="16" class="thumb" />
  <text x={end.x} y={end.y} class="on">{Math.floor(value / 3600)}h</text>
  <text x="150" y="150" class="mid">{brief(value)}</text>
</svg>

<style>
  svg {
    width: 300px;
  }
  path {
    fill: none;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .rail {
    stroke: var(--tk-surface);
  }
  .fill {
    stroke: var(--tk-accent);
  }
  .thumb {
    fill: var(--tk-ink);
    stroke: var(--tk-surface);
    stroke-width: 3;
  }
  .m {
    font-size: 13px;
    opacity: 0.6;
  }
  .on {
    font-size: 13px;
    fill: var(--tk-surface);
  }
  .mid {
    font-size: 16px;
    font-weight: 750;
  }
</style>
