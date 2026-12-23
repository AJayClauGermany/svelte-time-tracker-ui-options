<script lang="ts">
  import { angleAt, drag, slider, type DragPoint } from '../core/gestures'
  import { cueChange } from '../core/feedback.svelte'
  import { clock, clockParts, pad, polar, turn } from '../core/time'

  let { value = $bindable(540), hour12 = true }: { value?: number; hour12?: boolean } = $props()

  let mode = $state<'hour' | 'minute'>('hour')
  let dragging = $state(false)
  const now = $derived(clockParts(value, hour12))
  const id = $props.id()

  const inner = $derived(mode === 'hour' && !hour12 && now.h24 >= 12)
  const target = $derived(mode === 'hour' ? (now.h24 % 12) * 30 : now.m * 6)
  // The hand keeps turning the short way round, so its angle is allowed to run past 360.
  let hand = $state(0)
  $effect(() => {
    hand += turn(hand, target)
  })
  const reach = $derived(inner ? 72 : 108)
  const knob = $derived(polar(140, 140, reach, target))

  const labels = $derived.by(() => {
    if (mode === 'minute') return Array.from({ length: 12 }, (_, i) => ({ t: pad(i * 5), ...polar(140, 140, 108, i * 30), r: 0 }))
    const outer = Array.from({ length: 12 }, (_, i) => ({
      t: hour12 ? String(i || 12) : pad(i), ...polar(140, 140, 108, i * 30), r: 0,
    }))
    if (hour12) return outer
    return [...outer, ...Array.from({ length: 12 }, (_, i) => ({ t: String(i + 12), ...polar(140, 140, 72, i * 30), r: 1 }))]
  })

  function set(next: number) {
    cueChange(value, next)
    value = next
  }
  function pick(p: DragPoint) {
    const a = angleAt(p, 140, 140)
    if (mode === 'hour') {
      const h = Math.round(a / 30) % 12
      const late = hour12 ? now.pm : Math.hypot(p.x - 140, p.y - 140) < 90
      set((h + (late ? 12 : 0)) * 60 + now.m)
    } else set(now.h24 * 60 + (Math.round(a / 6) % 60))
  }
</script>

<div class="tk dial">
  <div class="top">
    <button class={{ on: mode === 'hour' }} onclick={() => (mode = 'hour')} aria-label="Edit hour, {now.h}">{hour12 ? now.h : pad(now.h)}</button>
    <span>:</span>
    <button class={{ on: mode === 'minute' }} onclick={() => (mode = 'minute')} aria-label="Edit minute, {now.m}">{pad(now.m)}</button>
    {#if hour12}
      <div class="half">
        <button class={{ on: !now.pm }} aria-pressed={!now.pm} onclick={() => now.pm && set(value - 720)}>AM</button>
        <button class={{ on: now.pm }} aria-pressed={now.pm} onclick={() => !now.pm && set(value + 720)}>PM</button>
      </div>
    {/if}
  </div>
  <svg
    viewBox="0 0 280 280"
    {...slider({
      label: mode === 'hour' ? 'Hour' : 'Minute',
      value,
      min: 0,
      max: 1439,
      text: clock(value, hour12),
      step: mode === 'hour' ? 60 : 1,
      big: mode === 'hour' ? 180 : 5,
      wrap: true,
      set,
    })}
    {@attach drag({
      start: (p) => {
        dragging = true
        pick(p)
      },
      move: pick,
      end: () => {
        dragging = false
        if (mode === 'hour') mode = 'minute'
      },
    })}
  >
    <defs><clipPath id="{id}-k"><circle cx={knob.x} cy={knob.y} r="21" /></clipPath></defs>
    <circle cx="140" cy="140" r="136" fill="var(--tk-soft)" />
    <g class={['hand', { dragging }]} style:transform="rotate({hand}deg)">
      <line x1="140" y1="140" x2="140" y2={140 - reach} />
      <circle cx="140" cy={140 - reach} r="21" />
    </g>
    <circle cx="140" cy="140" r="5" fill="var(--tk-accent)" />
    {#each labels as l (mode + l.r + l.t)}
      <text x={l.x} y={l.y} class={{ small: l.r }}>{l.t}</text>
    {/each}
    <!-- The same numbers again in the knob's text colour, showing only through the knob. -->
    <g clip-path="url(#{id}-k)" class={['over', { dragging }]}>
      {#each labels as l (mode + l.r + l.t)}
        <text x={l.x} y={l.y} class={{ small: l.r }}>{l.t}</text>
      {/each}
      {#if mode === 'minute' && now.m % 5}<circle cx={knob.x} cy={knob.y} r="4" />{/if}
    </g>
  </svg>
</div>

<style>
  .dial {
    width: 250px;
    display: grid;
    gap: 10px;
  }
  .top {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 4px;
    font-size: 34px;
    font-weight: 650;
    line-height: 1;
  }
  .top > button {
    width: 68px;
    height: 48px;
    border-radius: 8px;
    background: color-mix(in oklab, var(--tk-ink) 8%, transparent);
  }
  .top button.on {
    background: var(--tk-accent);
    color: var(--tk-on-accent);
  }
  .half {
    display: grid;
    margin-left: 6px;
    font-size: 13px;
  }
  .half button {
    padding: 0 10px;
    height: 24px;
    border-radius: 6px;
  }
  svg {
    border-radius: 50%;
  }
  .hand {
    transform-origin: 140px 140px;
    transition: transform 0.28s cubic-bezier(0.3, 1.3, 0.5, 1);
    fill: var(--tk-accent);
    stroke: var(--tk-accent);
    stroke-width: 2;
  }
  .hand.dragging {
    transition: none;
  }
  text {
    font-size: 17px;
  }
  text.small {
    font-size: 13px;
    opacity: 0.75;
  }
  .over text,
  .over circle {
    fill: var(--tk-on-accent);
    opacity: 1;
  }
  @media (prefers-reduced-motion: reduce) {
    .hand {
      transition: none;
    }
  }
</style>
