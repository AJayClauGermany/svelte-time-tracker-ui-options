<script lang="ts">
  import type { Art } from '../core/art'
  import Draw from '../core/Draw.svelte'
  import { drag, slider } from '../core/gestures'
  import { cueChange } from '../core/feedback.svelte'
  import { clamp, clock, mod, snap } from '../core/time'

  let {
    value = $bindable(540), hour12 = true, step = 5, skin,
  }: {
    value?: number
    hour12?: boolean
    step?: number
    /** Send this across the sky in place of the sun: an emoji, a picture or a drawing. */
    skin?: Art
  } = $props()

  const X = (t: number) => (t / 1440) * 320
  const Y = (t: number) => 150 + 100 * Math.cos((t / 720) * Math.PI)
  const track = Array.from({ length: 73 }, (_, i) => `${X(i * 20)},${Y(i * 20)}`).join(' ')
  const stars = [[22, 30, 1.4], [60, 72, 1], [96, 24, 1.8], [128, 96, 1], [168, 40, 1.3], [206, 84, 1], [236, 26, 1.7], [270, 66, 1.2], [300, 34, 1], [40, 118, 1], [286, 112, 1.4]]

  // Sky, top and bottom, at a few moments of the day.
  const sky: [number, number[], number[]][] = [
    [0, [10, 14, 44], [28, 34, 82]],
    [300, [22, 26, 78], [92, 62, 120]],
    [375, [84, 120, 200], [255, 170, 120]],
    [480, [70, 150, 240], [190, 226, 255]],
    [960, [60, 140, 236], [196, 228, 255]],
    [1080, [86, 92, 178], [255, 146, 84]],
    [1170, [26, 24, 78], [110, 58, 112]],
    [1440, [10, 14, 44], [28, 34, 82]],
  ]
  const at = $derived.by(() => {
    const i = Math.max(1, sky.findIndex(([t]) => t > value))
    const [t0, a0, b0] = sky[i - 1]
    const [t1, a1, b1] = sky[i]
    const k = (value - t0) / (t1 - t0)
    const mix = (p: number[], q: number[]) => `rgb(${p.map((c, n) => Math.round(c + (q[n] - c) * k)).join(' ')})`
    return { top: mix(a0, a1), low: mix(b0, b1) }
  })
  const dark = $derived(clamp((Y(value) - 130) / 70, 0, 1))
  const moon = $derived(mod(value + 720, 1440))
  const id = $props.id()

  let grab = 0
  function set(next: number) {
    cueChange(value, next)
    value = next
  }
</script>

<svg
  class="tk"
  viewBox="0 0 320 240"
  {...slider({ label: 'Sun position', value, min: 0, max: 1439, text: clock(value, hour12), step, big: 60, wrap: true, set })}
  {@attach drag({
    start: (p) => {
      // Grabbing the sun moves it from where it is; pressing anywhere else brings it there.
      const near = Math.abs(p.x - X(value)) < 34
      grab = near ? X(value) - p.x : 0
      if (!near) set(clamp(snap((p.x / 320) * 1440, step), 0, 1440 - step))
    },
    move: (p) => set(clamp(snap(((p.x + grab) / 320) * 1440, step), 0, 1440 - step)),
  })}
>
  <defs>
    <linearGradient id="{id}-s" x2="0" y2="1"><stop stop-color={at.top} /><stop offset="1" stop-color={at.low} /></linearGradient>
    <clipPath id="{id}-c"><rect width="320" height="240" rx="18" /></clipPath>
    <clipPath id="{id}-h"><rect width="320" height="150" /></clipPath>
  </defs>
  <g clip-path="url(#{id}-c)">
    <rect width="320" height="240" fill="url(#{id}-s)" />
    <g opacity={dark}>{#each stars as [x, y, r]}<circle cx={x} cy={y} {r} fill="#fff" />{/each}</g>
    <polyline points={track} class="track" />
    <g clip-path="url(#{id}-h)">
      <g transform="translate({X(moon)} {Y(moon)})">
        <circle r="13" fill="#eef0ff" />
        <circle cx="5" cy="-3" r="11" fill={at.top} opacity="0.9" />
      </g>
    </g>
    <g transform="translate({X(value)} {Y(value)})">
      <circle r="34" fill="#ffd34d" opacity={0.22 * (1 - dark)} />
      {#if skin}<Draw art={skin} x={-24} y={-24} w={48} />{:else}<circle r="19" fill={dark > 0.6 ? '#ff9f45' : '#ffd34d'} />{/if}
    </g>
    <path d="M0 150C60 136 110 148 160 150S260 160 320 146V240H0Z" fill="#12361f" opacity={0.78 + dark * 0.16} />
    <path d="M0 182C80 164 150 196 220 184S300 172 320 178V240H0Z" fill="#0c2616" />
    <!-- Below the horizon the sun stays visible as a ring, so it can still be grabbed. -->
    <circle cx={X(value)} cy={Y(value)} r="19" class="under" opacity={dark} />
    {#each [0, 6, 12, 18, 24] as h}
      <text x={clamp((h / 24) * 320, 22, 298)} y="224">{h === 0 || h === 24 ? (hour12 ? '12' : '0') : hour12 ? h % 12 || 12 : h}</text>
    {/each}
  </g>
</svg>

<style>
  svg {
    width: 330px;
  }
  .track {
    fill: none;
    stroke: #fff;
    stroke-width: 1.5;
    stroke-dasharray: 1 7;
    stroke-linecap: round;
    opacity: 0.7;
  }
  .under {
    fill: rgb(255 159 69 / 0.25);
    stroke: #ffb468;
    stroke-width: 2;
  }
  text {
    fill: #fff;
    font-size: 14px;
  }
</style>
