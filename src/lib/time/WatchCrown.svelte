<script lang="ts">
  import { drag, slider } from '../core/gestures'
  import { cueChange } from '../core/feedback.svelte'
  import { arc, clock, clockParts, mod, pad } from '../core/time'

  let { value = $bindable(540), hour12 = true }: { value?: number; hour12?: boolean } = $props()

  let unit = $state<60 | 1>(60)
  let turned = $state(0)
  let base = 0
  let start = 0
  const now = $derived(clockParts(value, hour12))

  function set(next: number) {
    next = mod(next, 1440)
    cueChange(value, next)
    value = next
  }
  const sweep = $derived(unit === 60 ? now.h24 * 15 : now.m * 6)
</script>

<svg
  class="tk"
  viewBox="0 0 220 200"
  {...slider({ label: unit === 60 ? 'Crown, hours' : 'Crown, minutes', value, min: 0, max: 1439, text: clock(value, hour12), step: unit, big: unit * 5, wrap: true, set })}
  {@attach drag({
    start: () => {
      base = value
      start = turned
    },
    move: (p) => {
      turned = start - p.dy
      set(base + Math.round(-p.dy / 9) * unit)
    },
    end: (p, moved) => {
      // A tap picks what the crown turns: left half hours, right half minutes, the crown itself swaps.
      if (!moved) unit = p.x > 184 ? (unit === 60 ? 1 : 60) : p.x < 100 ? 60 : 1
    },
  })}
>
  <!-- Crown, with ridges that roll as it turns -->
  <rect x="184" y="68" width="22" height="64" rx="7" fill="var(--tk-ink)" />
  {#each { length: 9 } as _, i}
    {const t = $derived(mod(i / 9 - turned / 63, 1) * Math.PI)}
    <line x1="188" x2="203" y1={100 - Math.cos(t) * 29} y2={100 - Math.cos(t) * 29} stroke="var(--tk-surface)" stroke-width="2.4" opacity={Math.sin(t)} />
  {/each}
  <circle cx="95" cy="100" r="93" fill="#0d0e12" />
  <circle cx="95" cy="100" r="82" fill="none" stroke="#2b2d36" stroke-width="7" />
  <path d={arc(95, 100, 82, 0, sweep)} class="arc" />
  <g class="nums">
    <rect x={unit === 60 ? 26 : 100} y="70" width={unit === 60 ? 64 : 66} height="54" rx="10" fill="var(--tk-accent)" />
    <text x="58" y="99" class={{ on: unit === 60 }}>{hour12 ? now.h : pad(now.h)}</text>
    <text x="95" y="96">:</text>
    <text x="133" y="99" class={{ on: unit === 1 }}>{pad(now.m)}</text>
    {#if hour12}<text class="s" x="95" y="146">{now.suffix}</text>{/if}
    <text class="s" x="95" y="50">{unit === 60 ? 'hours' : 'minutes'}</text>
  </g>
</svg>

<style>
  svg {
    width: 250px;
    border-radius: 24px;
  }
  .arc {
    fill: none;
    stroke: var(--tk-accent);
    stroke-width: 7;
    stroke-linecap: round;
  }
  .nums text {
    fill: #fff;
    font-size: 46px;
    font-stretch: 80%;
    font-weight: 700;
  }
  .nums text.on {
    fill: var(--tk-on-accent);
  }
  .nums .s {
    font-size: 15px;
    font-weight: 600;
    font-stretch: 100%;
  }
</style>
