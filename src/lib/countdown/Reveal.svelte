<script lang="ts">
  import { type Art } from '../core/art'
  import Draw from '../core/Draw.svelte'
  import { drag, slider } from '../core/gestures'
  import { cueChange } from '../core/feedback.svelte'
  import { CountdownTimer } from '../core/timers.svelte'
  import { clamp, hms, human } from '../core/time'
  import { scenes } from '../skins/scenes'

  let {
    timer = new CountdownTimer(), skin = scenes.whale,
  }: {
    timer?: CountdownTimer
    /** The hidden picture: one of `scenes`, a photo, or any art. It is cropped to 3 : 2. */
    skin?: Art
  } = $props()

  const id = $props.id()
  const COLS = 9
  const ROWS = 6
  // Tiles leave in a scattered order that is the same every time, so a pause doesn't reshuffle them.
  const order = Array.from({ length: COLS * ROWS }, (_, i) => (i * 23 + 11) % (COLS * ROWS))
  const open = $derived(Math.floor(timer.progress * order.length + 1e-6))
  let base = 0

  function set(sec: number) {
    if (sec === timer.duration && !timer.active) return
    cueChange(timer.duration, sec, 300)
    timer.set(sec)
  }
</script>

<svg
  class="tk"
  viewBox="0 0 300 260"
  {...slider({ label: 'Hidden picture, time until it shows', value: Math.round(timer.remaining), min: 0, max: timer.max, text: `${human(Math.ceil(timer.remaining))}, ${Math.round(timer.progress * 100)}% uncovered`, step: 60, big: 300, set })}
  onkeyup={(e) => e.key === 'Enter' && timer.toggle()}
  {@attach drag({
    start: () => {
      base = timer.active ? timer.remaining : timer.duration
    },
    move: (p) => Math.abs(p.px) > 3 && set(clamp(Math.round((base + p.dx * 15) / 60) * 60, 0, timer.max)),
    end: (_, moved) => !moved && timer.toggle(),
  })}
>
  <clipPath {id}><rect width="300" height="200" rx="16" /></clipPath>
  <g clip-path="url(#{id})">
    <rect width="300" height="200" fill="var(--tk-surface)" />
    <Draw art={skin} w={300} h={200} cover />
    {#each order as rank, i}
      <rect
        x={(i % COLS) * (300 / COLS) - 0.3}
        y={Math.floor(i / COLS) * (200 / ROWS) - 0.3}
        width={300 / COLS + 0.6}
        height={200 / ROWS + 0.6}
        class={['tile', { odd: (i % COLS) % 2, open: rank < open }]}
      />
    {/each}
  </g>
  {#if !timer.active}
    <text x="150" y="86" class="huge">{hms(timer.duration)}</text>
    <path d="M84 134H216M94 124L84 134 94 144M206 124L216 134 206 144" class="arrows" />
  {/if}
  <text x="4" y="230" class="big">{timer.active ? hms(Math.ceil(timer.remaining)) : 'Tap to start'}</text>
  <text x="296" y="230" class="do">{timer.done ? 'Tap to cover it again' : timer.running ? 'tap to pause' : timer.active ? 'tap to carry on' : 'slide to set'}</text>
</svg>

<style>
  svg {
    width: 330px;
  }
  .tile {
    fill: var(--tk-accent);
    transform-box: fill-box;
    transform-origin: center;
    transition: scale 0.45s, opacity 0.45s;
  }
  .odd {
    fill: color-mix(in oklab, var(--tk-accent) 90%, var(--tk-on-accent));
  }
  .open {
    scale: 0.2;
    opacity: 0;
  }
  .huge {
    fill: var(--tk-on-accent);
    font-size: 64px;
    font-weight: 750;
  }
  .arrows {
    fill: none;
    stroke: var(--tk-on-accent);
    stroke-width: 4;
    stroke-linecap: round;
    stroke-linejoin: round;
    opacity: 0.7;
  }
  .big {
    text-anchor: start;
    font-size: 28px;
    font-weight: 750;
  }
  .do {
    text-anchor: end;
    font-size: 15px;
    font-weight: 500;
    opacity: 0.75;
  }
</style>
