<script lang="ts">
  import Draw from '../core/Draw.svelte'
  import { drag, slider } from '../core/gestures'
  import { cueChange } from '../core/feedback.svelte'
  import { CountdownTimer } from '../core/timers.svelte'
  import { clamp, hms, human } from '../core/time'
  import { columns, type ColumnSkin } from '../skins/columns'

  let {
    timer = new CountdownTimer(), skin = columns.candle,
  }: {
    timer?: CountdownTimer
    /** One of `columns`, or your own. */
    skin?: ColumnSkin
  } = $props()

  const id = $props.id()
  const words = $derived(skin.words ?? { start: 'tap to start', stop: 'tap to pause', done: 'done' })

  const BASE = 268
  const TALL = 190
  const y = (sec: number) => BASE - 8 - (Math.min(sec, 3600) / 3600) * TALL
  const top = $derived(y(timer.remaining))
  const tall = $derived(BASE - top)
  const round = $derived(Math.min(skin.round ?? 0, tall))
  const column = $derived(`M82 ${top + round}Q82 ${top} ${82 + round} ${top}H${158 - round}Q158 ${top} 158 ${top + round}V${BASE}H82Z`)
  let grab = 0

  function set(sec: number) {
    if (sec === timer.duration && !timer.active) return
    cueChange(timer.remaining, sec, 300)
    timer.set(sec)
  }
</script>

<svg
  class="tk"
  style:--ink={skin.ink}
  viewBox="0 0 280 300"
  {...slider({ label: `${skin.name ?? 'Column'} height`, value: Math.round(timer.remaining), min: 0, max: 3600, text: `${human(Math.ceil(timer.remaining))}${timer.running ? ' left, running' : ''}`, step: 60, big: 300, set })}
  onkeyup={(e) => e.key === 'Enter' && timer.toggle()}
  {@attach drag({
    start: (p) => {
      grab = Math.abs(p.y - top) < 40 ? top - p.y : 0
    },
    move: (p) => set(clamp(Math.round((((BASE - 8 - p.y - grab) / TALL) * 3600) / 60) * 60, 0, 3600)),
    end: (_, moved) => !moved && timer.toggle(),
  })}
>
  <rect width="280" height="300" rx="18" fill={skin.sky} />
  {#if timer.running && skin.glow}
    <circle cx="120" cy={top - 26} r="120" fill={skin.glow} opacity="0.1" />
    <circle cx="120" cy={top - 26} r="74" fill={skin.glow} opacity="0.16" />
  {/if}
  <!-- Five-minute notches, as on the candle clocks this comes from -->
  {#each { length: 13 } as _, i}
    <line x1="172" x2={i % 3 ? 180 : 188} y1={y(i * 300)} y2={y(i * 300)} class={['notch', { past: i * 300 > timer.remaining }]} />
    {#if i % 3 === 0}<text x="196" y={y(i * 300)} class="n">{i * 5} min</text>{/if}
  {/each}
  {#if timer.active}<rect x="82" y={y(timer.duration)} width="76" height={BASE - y(timer.duration)} rx={skin.round ?? 0} class="was" />{/if}
  {#if skin.base}<Draw art={skin.base} x={58} y={BASE} w={124} h={24} />{/if}
  <clipPath {id}><path d={column} /></clipPath>
  <path d={column} fill={skin.fill} />
  <g clip-path="url(#{id})">
    {#if skin.band}
      <!-- Drawn from the bottom up, so the pattern stays put while the top comes down. -->
      {#each { length: 13 } as _, i}<g transform="translate(82 {y(i * 300) - 16})">{#each skin.band as b}<path d={b.d} fill={b.fill ?? 'none'} stroke={b.stroke} stroke-width={b.width} opacity={b.opacity} stroke-linecap="round" />{/each}</g>{/each}
    {/if}
    <rect x="140" y={top} width="18" height={tall} fill={skin.shade} opacity="0.75" />
  </g>
  {#if skin.tip}<Draw art={skin.tip} x={82} y={top - 44} w={76} h={44} />{/if}
  {#if timer.running && skin.lit !== null}
    <g transform="translate(120 {top - 10})"><g class="flame">
      {#if skin.lit}<Draw art={skin.lit} x={-38} y={-44} w={76} h={44} />{:else}
        <path d="M0 0C-14 -4 -14 -20 0 -44 14 -20 14 -4 0 0Z" fill="#ffb12b" />
        <path d="M0 -2C-7 -5 -6 -14 0 -26 6 -14 7 -5 0 -2Z" fill="#fff3c4" />
      {/if}
    </g></g>
  {:else if timer.done && skin.glow}
    <path d="M121 {top - 16}q-10 -14 0 -28t0 -28" class="smoke" />
  {/if}
  <text x="18" y="28" class="big">{hms(Math.ceil(timer.remaining))}</text>
  <text x="18" y="54" class="n">{timer.running ? words.stop : timer.done ? words.done : `drag taller, ${words.start}`}</text>
</svg>

<style>
  svg {
    width: 290px;
    overflow: hidden !important;
    border-radius: 18px;
  }
  .notch {
    stroke: var(--ink);
    stroke-width: 2;
  }
  .past {
    opacity: 0.35;
  }
  .was {
    fill: none;
    stroke: var(--ink);
    stroke-width: 1.5;
    stroke-dasharray: 3 5;
    opacity: 0.4;
  }
  text {
    fill: var(--ink);
    text-anchor: start;
  }
  .n {
    font-size: 14px;
    font-weight: 500;
  }
  .big {
    font-size: 30px;
    font-weight: 750;
  }
  .flame {
    animation: flick 0.9s ease-in-out infinite alternate;
  }
  @keyframes flick {
    0% {
      transform: skewX(-3deg) scaleY(0.95);
    }
    40% {
      transform: skewX(4deg) scaleY(1.06);
    }
    100% {
      transform: skewX(-1deg) scaleY(1);
    }
  }
  .smoke {
    fill: none;
    stroke: var(--ink);
    stroke-width: 3;
    stroke-linecap: round;
    opacity: 0.35;
  }
  @media (prefers-reduced-motion: reduce) {
    .flame {
      animation: none;
    }
  }
</style>
