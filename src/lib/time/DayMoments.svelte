<script lang="ts">
  import Draw from '../core/Draw.svelte'
  import { drag, slider } from '../core/gestures'
  import { cue, cueChange } from '../core/feedback.svelte'
  import { clamp, clock, human, mod } from '../core/time'
  import { moments as presets, type Moment } from '../skins/sets'

  let {
    value = $bindable(540), hour12 = true, step = 5, moments = presets.day,
  }: {
    value?: number
    hour12?: boolean
    step?: number
    /** Fixed points in your users' day: a name, a time and a picture. */
    moments?: Moment[]
  } = $props()

  // "Half an hour before dinner": pick what it is near, then slide it earlier or later.
  const REACH = 120
  const off = (m: Moment, t: number) => mod(t - m.at + 720, 1440) - 720
  const nearest = (t: number) => moments.reduce((a, m) => (Math.abs(off(m, t)) < Math.abs(off(a, t)) ? m : a))
  let chosen = $state<Moment | null>(null)
  // Stay with the chosen one until the time has moved out of its reach.
  const near = $derived(chosen && moments.includes(chosen) && Math.abs(off(chosen, value)) <= REACH ? chosen : nearest(value))
  const by = $derived(off(near, value))
  const words = $derived(by === 0 ? 'at' : `${human(Math.abs(by) * 60)} ${by < 0 ? 'before' : 'after'}`)
  const X = $derived(160 + (clamp(by, -REACH, REACH) / REACH) * 128)
  let grab = 0

  function set(t: number) {
    t = mod(t, 1440)
    if (t === value) return
    if (t === near.at) cue('major')
    else cueChange(value, t)
    value = t
  }
</script>

<div class="tk moments">
  <p class="say">{words} <b>{near.name}</b></p>
  <svg
    viewBox="0 0 320 112"
    {...slider({ label: `Before or after ${near.name}`, value: by, min: -REACH, max: REACH, text: `${words} ${near.name}, ${clock(value, hour12)}`, step, big: 30, set: (n) => { chosen = near; set(near.at + n) } })}
    {@attach drag({
      start: (p) => {
        chosen = near
        grab = Math.abs(p.x - X) < 40 ? X - p.x : 0
      },
      move: (p) => {
        if (!p.px && !p.py) return
        const m = Math.round((((p.x + grab - 160) / 128) * REACH) / step) * step
        set(near.at + clamp(m, -REACH, REACH))
      },
      end: (p, moved) => {
        if (!moved && Math.abs(p.x - X) > 40) set(near.at + clamp(Math.round((((p.x - 160) / 128) * REACH) / step) * step, -REACH, REACH))
      },
    })}
  >
    <rect x="8" y="58" width="304" height="12" rx="6" fill="var(--tk-surface)" />
    <rect x={Math.min(160, X)} y="58" width={Math.abs(X - 160)} height="12" fill="var(--tk-accent)" />
    {#each [-120, -90, -60, -30, 30, 60, 90, 120] as t}<line x1={160 + (t / REACH) * 128} x2={160 + (t / REACH) * 128} y1="78" y2={t % 60 ? 83 : 87} class="tick" />{/each}
    <text x="32" y="99" class="m">2 h before</text>
    <text x="288" y="99" class="m">2 h after</text>
    <circle cx="160" cy="64" r="30" fill="var(--tk-surface)" />
    <Draw art={near.art} x={138} y={42} w={44} />
    <g transform="translate({X} 0)">
      <path d="M0 50L-8 38H8Z" class="tab" />
      <rect x={clamp(-44, 2 - X, 318 - 88 - X)} y="4" width="88" height="34" rx="17" class="tab" />
      <text x={clamp(0, 46 - X, 274 - X)} y="22" class="t">{clock(value, hour12)}</text>
    </g>
  </svg>
  <div class="row" role="group" aria-label="Moments">
    {#each moments as m (m.name)}
      <button
        aria-pressed={m === near}
        onclick={() => {
          chosen = m
          if (value === m.at) return cue('press')
          cue('major')
          value = m.at
        }}
      >
        <svg viewBox="0 0 100 100" aria-hidden="true"><Draw art={m.art} w={100} /></svg>
        {m.name}
      </button>
    {/each}
  </div>
</div>

<style>
  .moments {
    width: 330px;
  }
  .say {
    margin: 0 0 14px;
    text-align: center;
    font-size: 22px;
    line-height: 1.2;
    font-weight: 500;
  }
  b {
    font-weight: 750;
  }
  .tick {
    stroke: var(--tk-ink);
    stroke-width: 2;
    opacity: 0.4;
  }
  .m {
    font-size: 13px;
    font-weight: 500;
  }
  .tab {
    fill: var(--tk-ink);
  }
  .t {
    fill: var(--tk-surface);
    font-size: 16px;
  }
  .row {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(0, 1fr);
    gap: 5px;
    margin-top: 12px;
  }
  .row button {
    padding: 8px 2px !important;
    border-radius: 12px;
    font-size: 13px !important;
    line-height: 1.15;
    font-stretch: 88%;
    font-weight: 600 !important;
    background: var(--tk-surface) !important;
  }
  .row button[aria-pressed='true'] {
    box-shadow: inset 0 0 0 3px var(--tk-accent);
  }
  .row svg {
    width: 30px;
    margin: 0 auto 4px;
  }
</style>
