<script lang="ts">
  import { createDetent } from 'svelte-detent'
  import { cueChange } from '../core/feedback.svelte'
  import { clock, pad } from '../core/time'

  let { value = $bindable(540), hour12 = true }: { value?: number; hour12?: boolean } = $props()

  const minutes = Array.from({ length: 1440 }, (_, i) => i)
  let width = $state(320)
  const count = $derived(Math.max(11, Math.floor(width / 8) | 1))

  // The physics, wheel and keyboard come from svelte-detent; only the minutes near the needle are in the DOM.
  const d = createDetent(() => ({
    items: minutes,
    value,
    onChange: (m: number) => {
      cueChange(value, m)
      value = m
    },
    changeOn: 'tick' as const,
    orientation: 'horizontal' as const,
    itemSize: 8,
    visibleCount: count,
    overscan: 10,
    loop: true,
    label: 'Time',
    getLabel: (m: number) => clock(m, hour12),
  }))
  const hourName = (m: number) => (hour12 ? `${(m / 60) % 12 || 12} ${m >= 720 ? 'PM' : 'AM'}` : `${pad(m / 60)}:00`)
  // Light by day, dark by night, with an hour of dawn and dusk.
  const light = (m: number) => Math.round(Math.max(0, Math.min(1, (m - 330) / 90, (1200 - m) / 90)) * 100)
</script>

<div class="tk ribbon" bind:clientWidth={width}>
  <output>{clock(value, hour12)}</output>
  <div class="window">
    <div {...d.rootAttrs} style="{d.rootStyle};height:96px;margin-inline:auto" class="root" {@attach d.attachRoot}>
      <div {...d.trackAttrs} style="{d.trackStyle};height:100%" {@attach d.attachTrack}>
        {#each d.rows as r (r.key)}
          <div {...r.attrs} style="{r.style};height:100%" class={['tick', { five: r.item % 5 === 0, hour: r.item % 60 === 0 }]} style:--light="{light(r.item)}%">
            {#if r.item % 60 === 0}<b>{hourName(r.item)}</b>{:else if r.item % 15 === 0}<i>{r.item % 60}</i>{/if}
          </div>
        {/each}
      </div>
    </div>
    <span class="needle"></span>
  </div>
  <div {...d.liveRegionAttrs} style={d.liveRegionStyle}>{d.announcement}</div>
</div>

<style>
  .ribbon {
    width: 340px;
    text-align: center;
  }
  output {
    display: block;
    font-size: 40px;
    font-weight: 700;
    margin-bottom: 14px;
  }
  .window {
    position: relative;
    overflow: hidden;
    border-radius: 14px;
    background: #14204d;
  }
  .root {
    overflow: visible !important;
    cursor: grab;
  }
  .tick {
    background: color-mix(in oklab, #a9d3ff var(--light), #14204d);
    color: color-mix(in oklab, #10204a var(--light), #fff);
  }
  .tick::before {
    content: '';
    position: absolute;
    left: 50%;
    top: 0;
    width: 1.5px;
    height: 14px;
    margin-left: -0.75px;
    background: currentColor;
    opacity: 0.45;
  }
  /* Labelled rows sit above their neighbours, whose backgrounds would cover the text. */
  .tick:has(b, i) {
    z-index: 1;
    overflow: visible;
  }
  .five::before {
    height: 24px;
    opacity: 0.8;
  }
  .hour::before {
    width: 3px;
    height: 42px;
    opacity: 1;
  }
  b,
  i {
    position: absolute;
    bottom: 12px;
    left: 50%;
    transform: translateX(-50%);
    white-space: nowrap;
    font-style: normal;
    font-size: 14px;
    pointer-events: none;
  }
  b {
    font-size: 19px;
  }
  .needle {
    position: absolute;
    left: 50%;
    top: 0;
    bottom: 0;
    width: 4px;
    margin-left: -2px;
    border-radius: 2px;
    background: #ff3b30;
    pointer-events: none;
    height: 58px;
  }
</style>
