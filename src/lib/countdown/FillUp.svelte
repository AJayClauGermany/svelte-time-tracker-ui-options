<script lang="ts">
  import { dress, type Art } from '../core/art'
  import Draw from '../core/Draw.svelte'
  import { drag, slider } from '../core/gestures'
  import { cueChange } from '../core/feedback.svelte'
  import { CountdownTimer } from '../core/timers.svelte'
  import { clamp, hms, human } from '../core/time'
  import { fills, plainFill, type FillSkin } from '../skins/fills'

  let {
    timer = new CountdownTimer(), skin = fills.coffee,
  }: {
    timer?: CountdownTimer
    /** One of `fills`, an emoji or a picture to drain, or your own outline. */
    skin?: Art | FillSkin
  } = $props()

  const id = $props.id()
  const s = $derived(dress<FillSkin>(skin, plainFill))
  const top = $derived(s.top ?? 0)
  const bottom = $derived(s.bottom ?? 200)
  const y = $derived(bottom - (Math.min(timer.remaining, timer.max) / timer.max) * (bottom - top))
  let grab = 0

  function set(sec: number) {
    if (sec === timer.duration && !timer.active) return
    cueChange(timer.remaining, sec, 300)
    timer.set(sec)
  }
  const wave = `M-80 0${'q10 -5 20 0t20 0'.repeat(9)}V220H-80Z`
</script>

<svg
  class="tk"
  viewBox="0 0 260 270"
  {...slider({ label: `${s.name ?? 'Level'}, time left`, value: Math.round(timer.remaining), min: 0, max: timer.max, text: `${human(Math.ceil(timer.remaining))}${timer.running ? ' left' : ''}`, step: 60, big: 300, set })}
  onkeyup={(e) => e.key === 'Enter' && timer.toggle()}
  {@attach drag({
    start: (p) => {
      grab = Math.abs(p.y - 6 - y) < 30 ? y + 6 - p.y : 0
    },
    move: (p) => set(clamp(Math.round((((bottom + 6 - p.y - grab) / (bottom - top)) * timer.max) / 60) * 60, 0, timer.max)),
    end: (_, moved) => !moved && timer.toggle(),
  })}
>
  <!-- A finger anywhere counts, not only on the drawing. -->
  <rect width="260" height="270" fill="transparent" />
  <g transform="translate(10 6)">
    {#if s.art}
      <clipPath id="{id}-k"><rect x="-20" {y} width="240" height={204 - y} /></clipPath>
      <g class="ghost"><Draw art={s.art} w={200} /></g>
      <g clip-path="url(#{id}-k)"><Draw art={s.art} w={200} /></g>
    {:else}
      {#each s.back ?? [] as b}<path d={b.d} fill={b.fill ?? 'none'} stroke={b.stroke} stroke-width={b.width} opacity={b.opacity} stroke-linejoin="round" stroke-linecap="round" />{/each}
      <clipPath id="{id}-c"><path d={s.cavity} /></clipPath>
      <path d={s.cavity} fill={s.empty} />
      <g clip-path="url(#{id}-c)">
        <g transform="translate(0 {y})">
          {#if s.still}<rect width="200" height="220" fill={s.liquid} />{:else}<path d={wave} fill={s.liquid} class={{ ripple: timer.running }} />{/if}
          {#if s.float && timer.remaining > 0}<g class={{ bob: timer.running }}><Draw art={s.float} x={70} y={-8} w={60} /></g>{/if}
        </g>
      </g>
      {#each s.front ?? [] as b}<path d={b.d} fill={b.fill ?? 'none'} stroke={b.stroke} stroke-width={b.width} opacity={b.opacity} stroke-linejoin="round" stroke-linecap="round" />{/each}
    {/if}
    <!-- Quarter hours beside it, and the level as a tab to pull. -->
    {#each { length: 5 } as _, i}
      <line x1="204" x2={i % 2 ? 210 : 216} y1={bottom - (i / 4) * (bottom - top)} y2={bottom - (i / 4) * (bottom - top)} class="tick" />
    {/each}
    <path d="M200 {y}l12 -9h26v18h-26Z" class="tab" />
  </g>
  <text x="110" y="228" class="big">{hms(Math.ceil(timer.remaining))}</text>
  <text x="110" y="256" class="do">{timer.running ? 'tap to pause' : timer.done ? 'empty. Tap to refill' : 'drag the level, tap to start'}</text>
</svg>

<style>
  svg {
    width: 280px;
  }
  .ghost {
    opacity: 0.22;
    filter: grayscale(1);
  }
  .tick {
    stroke: var(--tk-ink);
    stroke-width: 2;
    opacity: 0.45;
  }
  .tab {
    fill: var(--tk-ink);
  }
  .big {
    font-size: 34px;
    font-weight: 750;
  }
  .do {
    font-size: 15px;
    font-weight: 500;
    opacity: 0.75;
  }
  .ripple {
    animation: ripple 1.4s linear infinite;
  }
  .bob {
    animation: bob 2.2s ease-in-out infinite alternate;
  }
  @keyframes ripple {
    to {
      transform: translateX(40px);
    }
  }
  @keyframes bob {
    from {
      transform: translate(-26px, 1px);
    }
    to {
      transform: translate(26px, 9px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .ripple,
    .bob {
      animation: none;
    }
  }
</style>
