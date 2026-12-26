<script lang="ts">
  import { drag, slider } from '../core/gestures'
  import { cueChange } from '../core/feedback.svelte'
  import { clamp, human } from '../core/time'

  const familiar = [
    { s: 30, name: 'tying your shoes' },
    { s: 210, name: 'a song' },
    { s: 420, name: 'a boiled egg' },
    { s: 1320, name: 'a sitcom episode' },
    { s: 3600, name: 'a lunch break' },
    { s: 7200, name: 'a film' },
    { s: 28800, name: 'a night’s sleep' },
    { s: 86400, name: 'a whole day' },
  ]
  let {
    value = $bindable(1500), things = familiar,
  }: {
    value?: number
    /** Things your users know the length of, in seconds, 10 to 86400. */
    things?: { s: number; name: string }[]
  } = $props()

  const MIN = 10
  const MAX = 86400
  // Equal distances on the line are equal ratios of time.
  const pos = (s: number) => Math.log(clamp(s, MIN, MAX) / MIN) / Math.log(MAX / MIN)
  const raw = (k: number) => MIN * (MAX / MIN) ** clamp(k, 0, 1)
  /** Steps get coarser as the time gets longer, so every stop is a number people use. */
  const grain = (s: number) => (s < 120 ? 5 : s < 600 ? 30 : s < 3600 ? 60 : s < 7200 ? 300 : s < 21600 ? 900 : 1800)
  const round = (s: number) => clamp(Math.round(s / grain(s)) * grain(s), MIN, MAX)

  const like = $derived.by(() => {
    const t = things.reduce((a, b) => (Math.abs(Math.log(b.s / value)) < Math.abs(Math.log(a.s / value)) ? b : a))
    const n = value / t.s
    if (n > 0.85 && n < 1.18) return `about ${t.name}`
    if (n >= 1.18) return n < 1.7 ? `a bit longer than ${t.name}` : `about ${Math.round(n)} × ${t.name}`
    return n > 0.6 ? `a bit shorter than ${t.name}` : `less than ${t.name}`
  })
  const id = $props.id()
  let grab = 0

  function set(next: number) {
    cueChange(value, next, 3600)
    value = next
  }
</script>

<svg
  class="tk"
  viewBox="0 0 320 300"
  {...slider({
    label: 'Duration, seconds to a day',
    value: pos(value) * 100,
    min: 0,
    max: 100,
    text: `${human(value)}, ${like}`,
    step: 1,
    big: 10,
    set: (n) => {
      const up = n > pos(value) * 100
      const next = round(raw(n / 100))
      set(next === value ? round(value + (up ? 1 : -1) * grain(value)) : next)
    },
  })}
  {@attach drag({
    start: (p) => {
      const y = 284 - pos(value) * 268
      grab = Math.abs(p.y - y) < 24 ? y - p.y : 0
      set(round(raw((284 - p.y - grab) / 268)))
    },
    move: (p) => set(round(raw((284 - p.y - grab) / 268))),
  })}
>
  <!-- The horn widens with the time it stands for. -->
  <path d="M136 284L124 16H180L152 284Z" fill="var(--tk-surface)" />
  <clipPath id="{id}-horn"><path d="M136 284L124 16H180L152 284Z" /></clipPath>
  <rect x="110" y={284 - pos(value) * 268} width="100" height="300" fill="var(--tk-accent)" clip-path="url(#{id}-horn)" />
  {#each things as t (t.s)}
    {const y = $derived(284 - pos(t.s) * 268)}
    <line x1="186" x2="196" y1={y} y2={y} />
    <text x="201" {y} class={{ near: Math.abs(Math.log(t.s / value)) < 0.2 }}>{t.name}</text>
  {/each}
  <g transform="translate(0 {284 - pos(value) * 268})">
    <rect x="90" y="-3" width="94" height="6" rx="3" fill="var(--tk-ink)" />
    <rect x="0" y="-19" width="108" height="38" rx="19" fill="var(--tk-ink)" />
    <text x="54" y="1" class="now">{human(value)}</text>
  </g>
</svg>

<style>
  svg {
    width: 320px;
  }
  line {
    stroke: var(--tk-ink);
    stroke-width: 2;
  }
  text {
    text-anchor: start;
    font-size: 15px;
    font-weight: 500;
    opacity: 0.75;
  }
  text.near {
    font-weight: 750;
    opacity: 1;
  }
  text.now {
    text-anchor: middle;
    fill: var(--tk-surface);
    font-weight: 700;
    font-size: 16px;
    opacity: 1;
  }
</style>
