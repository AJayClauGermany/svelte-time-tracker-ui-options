<script lang="ts">
  import { drag, slider } from '../core/gestures'
  import { cueChange } from '../core/feedback.svelte'
  import { clamp, clock, mod, snap } from '../core/time'

  let {
    value = $bindable(540),
    hour12 = true,
    zones = ['America/New_York', 'Europe/London', 'Asia/Tokyo'],
    step = 5,
  }: { value?: number; hour12?: boolean; zones?: string[]; step?: number } = $props()

  /** Minutes a zone is ahead of this device today. */
  function ahead(tz: string) {
    const d = new Date()
    d.setSeconds(0, 0)
    return Math.round((new Date(d.toLocaleString('en-US', { timeZone: tz })).getTime() - d.getTime()) / 60000)
  }
  const cities = $derived([
    { name: 'You', off: 0 },
    ...zones.map((z) => ({ name: z.split('/').pop()!.replace('_', ' '), off: ahead(z) })),
  ])
  let width = $state(320)
  let base = 0

  function set(next: number) {
    cueChange(value, next)
    value = next
  }
  const day = (off: number) => {
    const day = Math.floor((value + off) / 1440)
    return day > 0 ? 'next day' : day < 0 ? 'day before' : ''
  }
  // Working hours for each city on your own axis, split where they run off the edge.
  const bands = (off: number) => {
    const a = mod(540 - off, 1440)
    return a + 480 > 1440 ? [[a, 1440], [0, a + 480 - 1440]] : [[a, a + 480]]
  }
  const awake = (off: number) => mod(value + off, 1440) >= 540 && mod(value + off, 1440) < 1020
</script>

<div
  class="tk cities"
  bind:clientWidth={width}
  {...slider({ label: 'Time across cities', value, min: 0, max: 1439, text: clock(value, hour12), step, big: 60, wrap: true, set })}
  {@attach drag({
    touch: 'pan-y',
    start: (p) => {
      const near = Math.abs(p.x - (value / 1440) * width) < 24
      base = near ? value : clamp(snap((p.x / width) * 1440, step), 0, 1440 - step)
      set(base)
    },
    move: (p) => set(clamp(snap(base + (p.dx / width) * 1440, step), 0, 1440 - step)),
  })}
>
  {#each cities as c (c.name)}
    <div class="city">
      <span>{c.name} <small>{day(c.off)}</small></span>
      <b class={{ awake: awake(c.off) }}>{clock(value + c.off, hour12)}</b>
      <div class="bar">
        {#each bands(c.off) as [a, b]}<i style:left="{a / 14.4}%" style:width="{(b - a) / 14.4}%"></i>{/each}
      </div>
    </div>
  {/each}
  <div class="line" style:left="{value / 14.4}%"></div>
</div>

<style>
  .cities {
    position: relative;
    width: 330px;
    display: grid;
    gap: 12px;
    padding-top: 10px;
  }
  .city {
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: baseline;
    font-size: 16px;
    font-weight: 600;
  }
  small {
    font-size: 13px;
    font-weight: 500;
    color: var(--tk-dim);
  }
  b {
    font-size: 18px;
    padding: 0 7px;
    border-radius: 6px;
    margin-bottom: 4px;
  }
  b.awake {
    background: var(--tk-accent);
    color: var(--tk-on-accent);
  }
  .bar {
    position: relative;
    grid-column: 1 / -1;
    height: 26px;
    border-radius: 6px;
    overflow: hidden;
    background: var(--tk-line);
  }
  i {
    position: absolute;
    inset-block: 0;
    background: var(--tk-accent);
    opacity: 0.55;
  }
  .line {
    position: absolute;
    top: 0;
    bottom: -6px;
    width: 4px;
    margin-left: -2px;
    border-radius: 2px;
    background: var(--tk-ink);
  }
  .line::after {
    content: '';
    position: absolute;
    bottom: -8px;
    left: 50%;
    width: 18px;
    height: 18px;
    margin-left: -9px;
    border-radius: 50%;
    background: var(--tk-ink);
  }
</style>
