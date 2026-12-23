<script lang="ts">
  import { drag, slider } from '../core/gestures'
  import { cueChange } from '../core/feedback.svelte'
  import { CountdownTimer } from '../core/timers.svelte'
  import { clamp, hms, human } from '../core/time'

  let { timer = new CountdownTimer() }: { timer?: CountdownTimer } = $props()

  const BASE = 268
  const TALL = 190
  const y = (sec: number) => BASE - 8 - (Math.min(sec, 3600) / 3600) * TALL
  const top = $derived(y(timer.remaining))
  let grab = 0

  function set(sec: number) {
    if (sec === timer.duration && !timer.active) return
    cueChange(timer.remaining, sec, 300)
    timer.set(sec)
  }
</script>

<svg
  class="tk"
  viewBox="0 0 280 300"
  {...slider({ label: 'Candle height', value: Math.round(timer.remaining), min: 0, max: 3600, text: `${human(Math.ceil(timer.remaining))}${timer.running ? ' left, burning' : ''}`, step: 60, big: 300, set })}
  onkeyup={(e) => e.key === 'Enter' && timer.toggle()}
  {@attach drag({
    start: (p) => {
      grab = Math.abs(p.y - top) < 40 ? top - p.y : 0
    },
    move: (p) => set(clamp(Math.round((((BASE - 8 - p.y - grab) / TALL) * 3600) / 60) * 60, 0, 3600)),
    end: (_, moved) => !moved && timer.toggle(),
  })}
>
  <rect width="280" height="300" rx="18" fill="#1a1424" />
  {#if timer.running}
    <circle cx="120" cy={top - 26} r="120" fill="#ff9d3c" opacity="0.1" />
    <circle cx="120" cy={top - 26} r="74" fill="#ffb84d" opacity="0.14" />
  {/if}
  <!-- Five-minute notches, as on the candle clocks this comes from -->
  {#each { length: 13 } as _, i}
    <line x1="172" x2={i % 3 ? 180 : 188} y1={y(i * 300)} y2={y(i * 300)} class={['notch', { past: i * 300 > timer.remaining }]} />
    {#if i % 3 === 0}<text x="196" y={y(i * 300)} class="n">{i * 5} min</text>{/if}
  {/each}
  {#if timer.active}<rect x="82" y={y(timer.duration)} width="76" height={BASE - y(timer.duration)} rx="8" class="was" />{/if}
  <path d="M82 {top + 8}Q82 {top} 90 {top}H150Q158 {top} 158 {top + 8}V{BASE}H82Z" fill="#f7ead2" />
  <path d="M140 {top}H150Q158 {top} 158 {top + 8}V{BASE}H140Z" fill="#dcc7a4" />
  {#if timer.active && !timer.done}<path d="M92 {top + 2}q-4 0 -4 14v14a5 5 0 0 0 10 0v-10q0-6 5-10z" fill="#fffaf0" />{/if}
  <line x1="120" x2="121" y1={top} y2={top - 13} stroke="#4b3b32" stroke-width="3" stroke-linecap="round" />
  {#if timer.running}
    <g transform="translate(120 {top - 10})"><g class="flame">
      <path d="M0 0C-14 -4 -14 -20 0 -44 14 -20 14 -4 0 0Z" fill="#ffb12b" />
      <path d="M0 -2C-7 -5 -6 -14 0 -26 6 -14 7 -5 0 -2Z" fill="#fff3c4" />
    </g></g>
  {:else if timer.done}
    <path d="M121 {top - 16}q-10 -14 0 -28t0 -28" class="smoke" />
  {/if}
  <rect x="58" y={BASE} width="124" height="12" rx="6" fill="#c08a3e" />
  <text x="18" y="28" class="big">{hms(Math.ceil(timer.remaining))}</text>
  <text x="18" y="54" class="n">{timer.running ? 'tap to blow out' : timer.done ? 'burnt down' : 'drag taller, tap to light'}</text>
</svg>

<style>
  svg {
    width: 290px;
    overflow: hidden !important;
    border-radius: 18px;
  }
  .notch {
    stroke: #fff;
    stroke-width: 2;
  }
  .past {
    opacity: 0.35;
  }
  .was {
    fill: none;
    stroke: #fff;
    stroke-width: 1.5;
    stroke-dasharray: 3 5;
    opacity: 0.4;
  }
  text {
    fill: #fff;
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
    stroke: #fff;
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
