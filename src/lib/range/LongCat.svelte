<script lang="ts">
  import { isArt, type Art } from '../core/art'
  import Draw from '../core/Draw.svelte'
  import { slider } from '../core/gestures'
  import { clamp, clock, human, span } from '../core/time'
  import { stretchers, type StretchSkin } from '../skins/stretchers'
  import { dayLine, settle, type Held } from './line'

  let {
    start = $bindable(540), end = $bindable(1050), hour12 = true, step = 15, skin = stretchers.cat,
  }: {
    start?: number
    end?: number
    hour12?: boolean
    step?: number
    /** One of `stretchers`, your own, or just a head: an emoji or a picture. */
    skin?: Art | StretchSkin
  } = $props()

  const s = $derived<StretchSkin>(isArt(skin) ? { head: skin, body: 'var(--tk-accent)', stripe: 'var(--tk-on-accent)', top: 52, bottom: 94 } : skin)
  const id = $props.id()
  const L = 34
  const W = 272
  const X = (m: number) => L + (m / 1440) * W
  let held = $state<Held>(null)
  const len = $derived(span(start, end))
  const wraps = $derived(start + len > 1440)
  // Past midnight it leaves on the right and comes in on the left: the same animal, drawn a day apart.
  const copies = $derived(wraps ? [0, -W] : [0])
  const a = $derived(X(start))
  const b = $derived(X(start + len))
  const tag = (m: number) => clamp(X(m), 44, 296)
  const close = $derived(Math.abs(tag(end) - tag(start)) < 90)

  function set(from: number, to: number) {
    const next = settle({ start, end }, from, to, step)
    if (next) ({ start, end } = next)
  }
</script>

<svg
  class="tk"
  viewBox="0 0 340 236"
  role="group"
  aria-label="From {clock(start, hour12)} to {clock(end, hour12)}, {human(len * 60)}"
  {@attach dayLine({ x: L, width: W, step, get: () => ({ start, end }), set, hold: (h) => (held = h) })}
>
  <rect width="340" height="236" fill="transparent" />
  <text x="170" y="14" class="len">{human(len * 60)}</text>
  <clipPath {id}><rect x={wraps ? L : -60} y="-60" width={wraps ? W : 460} height="320" /></clipPath>
  <g clip-path="url(#{id})">
    {#each copies as dx}
      <g transform="translate({dx} 62)" class={{ carried: held === 'both' }}>
        {#if s.tail}<Draw art={s.tail} x={a - 60} w={80} h={100} />{/if}
        <rect x={a + (s.tail ? 17 : 0)} y={s.top} width={Math.max(0, b - a - (s.tail ? 34 : 14))} height={s.bottom - s.top} rx={s.tail ? 0 : 14} fill={s.body} />
        {#if s.belly && b - a > 36}<rect x={a + 17} y={s.bottom - (s.bottom - s.top) * 0.28} width={b - a - 34} height={(s.bottom - s.top) * 0.28} fill={s.belly} />{/if}
        <!-- A stripe on every whole hour, so the length can be counted -->
        {#if s.stripe}
          {#each { length: Math.ceil(len / 60) + 1 } as _, i}
            {const x = $derived(X((Math.ceil(start / 60) + i) * 60))}
            {#if x > a + 20 && x < b - 24}<line x1={x} x2={x} y1={s.top + 5} y2={s.top + (s.bottom - s.top) * 0.48} stroke={s.stripe} class="stripe" />{/if}
          {/each}
        {/if}
        <Draw art={s.head} x={b - 20} y={isArt(skin) ? 30 : 0} w={isArt(skin) ? 64 : 80} h={isArt(skin) ? 64 : 100} />
      </g>
    {/each}
  </g>
  <line x1={L} x2={L + W} y1="162" y2="162" class="ground" />
  {#each { length: 9 } as _, i}
    <line x1={X(i * 180)} x2={X(i * 180)} y1="162" y2={i % 2 ? 167 : 171} class="tick" />
    {#if i % 2 === 0}<text x={X(i * 180)} y="181" class="h">{hour12 ? ['12a', '6a', '12p', '6p', '12a'][i / 2] : i * 3}</text>{/if}
  {/each}
  {#each [{ k: 'start', at: start }, { k: 'end', at: end }] as g (g.k)}
    {const x = $derived(close ? (g.k === 'start' ? Math.min(tag(start), 206) : Math.min(tag(start), 206) + 90) : tag(g.at))}
    <g {...slider({ label: g.k === 'start' ? 'Start' : 'End', value: g.at, min: 0, max: 1439, text: clock(g.at, hour12), step, big: 60, wrap: true, set: (v) => (g.k === 'start' ? set(v, end) : set(start, v)) })}>
      <path d="M{X(g.at)} 158L{X(g.at) - 6} 168H{X(g.at) + 6}Z" class="pin" />
      <rect x={x - 43} y="196" width="86" height="32" rx="16" class={['pin', { held: held === g.k }]} />
      <text {x} y="213" class="t">{clock(g.at, hour12)}</text>
    </g>
  {/each}
</svg>

<style>
  svg {
    width: 340px;
  }
  .len {
    font-size: 25px;
    font-weight: 750;
  }
  .carried {
    translate: 0 -8px;
  }
  .stripe {
    stroke-width: 4;
    stroke-linecap: round;
  }
  .ground,
  .tick {
    stroke: var(--tk-ink);
    stroke-width: 2;
  }
  .ground {
    stroke-width: 3;
  }
  .h {
    font-size: 13px;
    font-weight: 500;
  }
  .pin {
    fill: var(--tk-ink);
  }
  .held {
    fill: var(--tk-accent);
  }
  .t {
    fill: var(--tk-surface);
    font-size: 15px;
  }
</style>
