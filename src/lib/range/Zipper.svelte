<script lang="ts">
  import { type Art } from '../core/art'
  import Draw from '../core/Draw.svelte'
  import { slider } from '../core/gestures'
  import { clamp, clock, human, span } from '../core/time'
  import { dayLine, settle, type Held } from './line'

  let {
    start = $bindable(540), end = $bindable(1050), hour12 = true, step = 15, skin,
  }: {
    start?: number
    end?: number
    hour12?: boolean
    step?: number
    /** What shows inside the open part: a picture, a drawing or an emoji. */
    skin?: Art
  } = $props()

  // A bag with two pulls. The open part is the time.
  const id = $props.id()
  const L = 22
  const W = 296
  const Y = 96
  const X = (m: number) => L + (m / 1440) * W
  let held = $state<Held>(null)
  const len = $derived(span(start, end))
  const wide = $derived(Math.min(54, 14 + len * 0.09))
  /** Half the gap at a time of day: nothing outside the range, a lens inside it. */
  const gap = (m: number) => {
    const k = span(start, m) / (len || 1)
    return k < 1 && len ? wide * Math.sin(Math.PI * k) ** 0.62 : 0
  }
  const N = 72
  const teeth = $derived(Array.from({ length: N + 1 }, (_, i) => ({ x: X((i / N) * 1440), g: gap(Math.min(1439.9, (i / N) * 1440)) })))
  const mouth = $derived(`M${teeth.map((t) => `${t.x} ${Y - t.g}`).join('L')}L${teeth.toReversed().map((t) => `${t.x} ${Y + t.g}`).join('L')}Z`)
  const tag = (m: number) => clamp(X(m), 48, 292)
  const near = $derived(Math.abs(tag(end) - tag(start)) < 92)

  function set(from: number, to: number) {
    const next = settle({ start, end }, from, to, step)
    if (next) ({ start, end } = next)
  }
</script>

<svg
  class="tk"
  viewBox="0 -32 340 260"
  role="group"
  aria-label="Open from {clock(start, hour12)} to {clock(end, hour12)}, {human(len * 60)}"
  {@attach dayLine({ x: L, width: W, step, get: () => ({ start, end }), set, hold: (h) => (held = h) })}
>
  <text x="170" y="-14" class="len">{human(len * 60)}</text>
  <defs><clipPath {id}><path d={mouth} /></clipPath></defs>
  <rect x="2" y="16" width="336" height="160" rx="26" fill="var(--tk-accent)" />
  <rect x="10" y="24" width="320" height="144" rx="20" class="stitch" />
  <path d={mouth} class="inside" />
  <g clip-path="url(#{id})">
    {#if skin}<Draw art={skin} x={L} y={Y - 56} w={W} h={112} cover />{/if}
    {#each { length: 24 } as _, h}<line x1={X(h * 60)} x2={X(h * 60)} y1="30" y2="164" class={['hour', { over: skin }]} />{/each}
  </g>
  {#each teeth as t, i}
    {#if i % 2 || t.g > 3}<rect x={t.x - 1.7} y={Y - t.g - 4} width="3.4" height="8" rx="1.4" class="tooth" />{/if}
    {#if i % 2 === 0 || t.g > 3}<rect x={t.x - 1.7} y={Y + t.g - 4} width="3.4" height="8" rx="1.4" class="tooth" />{/if}
  {/each}
  {#each [{ k: 'start', at: start }, { k: 'end', at: end }] as g (g.k)}
    {const x = $derived(near ? Math.min(tag(start), 200) + (g.k === 'start' ? 0 : 92) : tag(g.at))}
    <g {...slider({ label: g.k === 'start' ? 'Opens' : 'Closes', value: g.at, min: 0, max: 1439, text: clock(g.at, hour12), step, big: 60, wrap: true, set: (v) => (g.k === 'start' ? set(v, end) : set(start, v)) })}>
      <path d="M{X(g.at)} {Y}L{x} 200" class="cord" />
      <rect x={X(g.at) - 11} y={Y - 14} width="22" height="28" rx="8" class={['pull', { held: held === g.k }]} />
      <circle cx={X(g.at)} cy={Y} r="4" fill="var(--tk-ink)" />
      <rect x={x - 44} y="192" width="88" height="34" rx="17" fill="var(--tk-ink)" />
      <text {x} y="210" class="t">{clock(g.at, hour12)}</text>
    </g>
  {/each}
</svg>

<style>
  svg {
    width: 340px;
  }
  .stitch {
    fill: none;
    stroke: var(--tk-on-accent);
    stroke-width: 2;
    stroke-dasharray: 7 6;
    opacity: 0.5;
  }
  .inside {
    fill: var(--tk-surface);
  }
  .hour {
    stroke: var(--tk-line);
    stroke-width: 1.5;
  }
  .over {
    stroke: #fff;
    opacity: 0.35;
  }
  .tooth {
    fill: var(--tk-ink);
  }
  .pull {
    fill: var(--tk-surface);
    stroke: var(--tk-ink);
    stroke-width: 4;
  }
  .pull.held {
    fill: var(--tk-soft);
  }
  .cord {
    fill: none;
    stroke: var(--tk-ink);
    stroke-width: 5;
    stroke-linecap: round;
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
