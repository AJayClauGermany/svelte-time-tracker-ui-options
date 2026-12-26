<script lang="ts">
  import { isArt, type Art } from '../core/art'
  import Draw from '../core/Draw.svelte'
  import { drag, slider } from '../core/gestures'
  import { cueChange } from '../core/feedback.svelte'
  import { CountdownTimer } from '../core/timers.svelte'
  import { hms, human } from '../core/time'
  import { journeys, type JourneySkin } from '../skins/journeys'

  let {
    timer = new CountdownTimer(), skin = journeys.rocket,
  }: {
    timer?: CountdownTimer
    /** One of `journeys`, your own, or just a traveller: an emoji or a picture. */
    skin?: Art | JourneySkin
  } = $props()

  // Arrival is zero. Pull the traveller back along the way for more time.
  const s = $derived<JourneySkin>(isArt(skin) ? { ...journeys.snail, name: undefined, mover: skin } : skin)
  const id = $props.id()
  const N = 180
  let way = $state<SVGPathElement>()
  const dots = $derived.by(() => {
    if (!way || !s.path) return []
    const len = way.getTotalLength()
    return Array.from({ length: N + 1 }, (_, i) => way!.getPointAtLength((len * i) / N))
  })
  const k = $derived(1 - Math.min(timer.remaining, timer.max) / timer.max)
  const here = $derived.by(() => {
    if (!dots.length) return { x: 0, y: 0, a: 0 }
    const i = Math.min(N - 1, Math.floor(k * N))
    const [p, q] = [dots[i], dots[i + 1]]
    const f = k * N - i
    return { x: p.x + (q.x - p.x) * f, y: p.y + (q.y - p.y) * f, a: (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI }
  })
  const goal = $derived(dots.at(-1) ?? { x: 0, y: 0 })
  const size = $derived(s.size ?? 54)
  const goalSize = $derived(s.goalSize ?? 60)
  const lift = $derived(s.stand ? 1 : 0.5)
  let near = 0
  let off = { x: 0, y: 0 }

  function set(sec: number) {
    if (sec === timer.duration && !timer.active) return
    cueChange(timer.remaining, sec, 300)
    timer.set(sec)
  }
  /** Closest place on the way, looking only nearby so it can't jump across a bend. */
  function follow(p: { x: number; y: number }, reach: number) {
    let best = near
    let d = Infinity
    for (let i = Math.max(0, near - reach); i <= Math.min(N, near + reach); i++) {
      const e = Math.hypot(dots[i].x - p.x, dots[i].y - p.y)
      if (e < d) ((d = e), (best = i))
    }
    near = best
    set(Math.round(((1 - best / N) * timer.max) / 60) * 60)
  }
</script>

<div class="tk way" style:--sky={s.sky} style:--ink={s.ink}>
  <svg
    viewBox="0 0 320 200"
    {...slider({ label: `${s.name ?? 'Journey'}, time to go`, value: Math.round(timer.remaining), min: 0, max: timer.max, text: `${human(Math.ceil(timer.remaining))} to go`, step: 60, big: 300, set })}
    onkeyup={(e) => e.key === 'Enter' && timer.toggle()}
    {@attach drag({
      start: (p) => {
        near = Math.round(k * N)
        const held = Math.hypot(p.x - here.x, p.y - here.y - size * (0.5 - lift)) < size * 0.7
        off = held ? { x: here.x - p.x, y: here.y - p.y } : { x: 0, y: 0 }
        if (!held) follow(p, N)
      },
      move: (p) => (p.px || p.py) && follow({ x: p.x + off.x, y: p.y + off.y }, 24),
    })}
  >
    <clipPath {id}><rect width="320" height="200" rx="18" /></clipPath>
    <g clip-path="url(#{id})">
      <rect width="320" height="200" fill={s.sky} />
      {#each s.back ?? [] as b}<path d={b.d} fill={b.fill ?? 'none'} stroke={b.stroke} stroke-width={b.width} opacity={b.opacity} />{/each}
      <path d={s.path} bind:this={way} class="path" pathLength="60" />
      {#if timer.active}
        {const from = $derived(60 - Math.min(60, timer.duration / 60))}
        <path d={s.path} class="done" style:stroke={s.trail} pathLength="60" stroke-dasharray="0 {from} {Math.max(0, k * 60 - from)} 60" />
      {/if}
      <!-- A stop every ten minutes -->
      {#each [0, 10, 20, 30, 40, 50] as m}
        {const p = $derived(dots[Math.round((m / 60) * N)])}
        {#if p}<circle cx={p.x} cy={p.y} r="3.5" class="stop" />{/if}
      {/each}
      <g class={{ hop: timer.done }}><Draw art={s.goal} x={goal.x - goalSize / 2} y={goal.y - goalSize * lift} w={goalSize} /></g>
    </g>
    <g transform="translate({here.x} {here.y}) rotate({s.turn ? here.a : 0})">
      <g class={{ go: timer.running }}><Draw art={s.mover} x={-size / 2} y={-size * lift} w={size} /></g>
    </g>
  </svg>
  <div class="row">
    <output>{hms(Math.ceil(timer.remaining))}</output>
    <span>{timer.done ? 'There!' : timer.running ? 'to go' : 'Pull back for more time'}</span>
    <button disabled={!timer.duration} onclick={() => timer.toggle()}>{timer.running ? 'Wait' : timer.done ? 'Again' : 'Go'}</button>
  </div>
</div>

<style>
  .way {
    width: 330px;
  }
  .path {
    fill: none;
    stroke: var(--ink);
    stroke-width: 2.5;
    stroke-dasharray: 0.35 0.65;
    stroke-linecap: round;
    opacity: 0.45;
  }
  .done {
    fill: none;
    stroke: var(--ink);
    stroke-width: 5;
  }
  .stop {
    fill: var(--sky);
    stroke: var(--ink);
    stroke-width: 2;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 10px;
  }
  output {
    font-size: 34px;
    line-height: 1.1;
    font-weight: 750;
  }
  span {
    flex: 1;
    font-size: 15px;
    line-height: 1.25;
    color: var(--tk-dim);
  }
  button {
    min-width: 72px;
    min-height: 46px;
    border-radius: 23px;
    font-weight: 700 !important;
    background: var(--tk-accent) !important;
    color: var(--tk-on-accent) !important;
  }
  button:disabled {
    opacity: 0.4;
  }
  .go {
    animation: go 0.5s ease-in-out infinite alternate;
  }
  .hop {
    transform-box: fill-box;
    transform-origin: 50% 100%;
    animation: hop 0.35s ease-out 4 alternate;
  }
  @keyframes go {
    to {
      transform: translateY(-3px);
    }
  }
  @keyframes hop {
    to {
      transform: scale(1.14, 0.94);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .go,
    .hop {
      animation: none;
    }
  }
</style>
