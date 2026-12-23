<script lang="ts">
  import { angleAt, drag, slider } from '../core/gestures'
  import { cueChange } from '../core/feedback.svelte'
  import { clamp, clock, clockParts, pad, polar } from '../core/time'

  let { value = $bindable(540), hour12 = true }: { value?: number; hour12?: boolean } = $props()

  const COLS = 6
  const CW = 320 / COLS
  const CH = 60
  let open = $state<{ hour: number; x: number; y: number } | null>(null)
  const now = $derived(clockParts(value, hour12))
  const name = (h: number) => (hour12 ? String(h % 12 || 12) : pad(h))

  function set(next: number) {
    cueChange(value, next)
    value = next
  }
  // The ring is drawn where it fits; the finger's direction is what counts.
  const ring = $derived(open && { x: clamp(open.x, 88, 232), y: clamp(open.y, 88, 172) })
</script>

<svg
  class="tk"
  viewBox="0 0 320 260"
  {...slider({ label: 'Hour and minute grid', value, min: 0, max: 1439, text: clock(value, hour12), step: 5, big: 60, wrap: true, set })}
  {@attach drag({
    start: (p) => {
      const c = clamp(Math.floor(p.x / CW), 0, COLS - 1)
      const r = clamp(Math.floor((p.y - 20) / CH), 0, 3)
      open = { hour: r * COLS + c, x: p.x, y: p.y }
      set(open.hour * 60)
    },
    move: (p) => {
      if (open && Math.hypot(p.dx, p.dy) > 18) set(open.hour * 60 + (Math.round(angleAt(p, open.x, open.y) / 30) % 12) * 5)
      else if (open) set(open.hour * 60)
    },
    end: () => (open = null),
  })}
>
  <g class={{ back: open }}>
    {#each { length: 24 } as _, h}
      {const x = $derived((h % COLS) * CW)}
      {const y = $derived(20 + Math.floor(h / COLS) * CH)}
      <rect x={x + 2} y={y + 2} width={CW - 4} height={CH - 4} rx="8" class={{ on: now.h24 === h, late: h >= 12 }} />
      <!-- How far into the hour the minutes are. -->
      {#if now.h24 === h}<rect class="fill" x={x + 8} y={y + CH - 13} width={(CW - 16) * (now.m / 60)} height="5" rx="2.5" />{/if}
      <text x={x + CW / 2} y={y + CH / 2 - (now.h24 === h ? 4 : 0)} class={{ onText: now.h24 === h }}>{name(h)}{#if hour12 && h % 12 === 0}<tspan class="side" dx="2">{h ? 'pm' : 'am'}</tspan>{/if}</text>
    {/each}
  </g>
  {#if ring && open}
    <circle class="plate" cx={ring.x} cy={ring.y} r="86" />
    {#each { length: 12 } as _, i}
      {const p = $derived(polar(ring.x, ring.y, 65, i * 30))}
      <circle cx={p.x} cy={p.y} r="17" class={['pip', { on: now.m === i * 5 }]} />
      <text x={p.x} y={p.y} class={['min', { onText: now.m === i * 5 }]}>{pad(i * 5)}</text>
    {/each}
    <text class="mid" x={ring.x} y={ring.y}>{name(open.hour)}:{pad(now.m)}</text>
  {/if}
</svg>

<style>
  svg {
    width: 330px;
  }
  rect {
    fill: var(--tk-surface);
  }
  rect.late {
    fill: var(--tk-soft);
  }
  rect.on,
  .pip.on {
    fill: var(--tk-accent);
  }
  .fill {
    fill: var(--tk-on-accent);
  }
  text {
    font-size: 21px;
  }
  .onText {
    fill: var(--tk-on-accent);
  }
  .side {
    font-size: 13px;
  }
  .back {
    opacity: 0.35;
  }
  .plate {
    fill: var(--tk-surface);
    stroke: var(--tk-ink);
    stroke-width: 2.5;
  }
  .pip {
    fill: transparent;
  }
  .min {
    font-size: 16px;
  }
  .mid {
    font-size: 25px;
    font-weight: 750;
  }
</style>
