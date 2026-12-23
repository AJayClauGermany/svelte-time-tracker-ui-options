<script lang="ts">
  import { angleAt, drag, slider } from '../core/gestures'
  import { cueChange } from '../core/feedback.svelte'
  import { clock, clockParts, mod, pad, polar, turn } from '../core/time'

  let { value = $bindable(540), hour12 = true, hand = 'right' }: { value?: number; hour12?: boolean; hand?: 'left' | 'right' } = $props()

  // Two wheels share a pivot in the thumb's corner. The mark sits on the diagonal and the wheels turn under it.
  let flipped = $state(false)
  const left = $derived((hand === 'left') !== flipped)
  const px = $derived(left ? 0 : 300)
  const PY = 290
  const mark = $derived(left ? 45 : 315)
  const now = $derived(clockParts(value, hour12))

  let on = $state<'hour' | 'minute' | null>(null)
  let raw = $state(0)
  let last = 0

  function set(next: number) {
    next = mod(next, 1440)
    cueChange(value, next)
    value = next
  }
  // Labels within the visible quarter, by their distance in steps from the mark.
  const hours = $derived.by(() => {
    const c = on === 'hour' ? raw : now.h24
    return Array.from({ length: 7 }, (_, i) => Math.round(c) - 3 + i).map((h) => ({ h, a: mark + (h - c) * 19 }))
  })
  const minutes = $derived.by(() => {
    const c = on === 'minute' ? raw : now.m
    return Array.from({ length: 31 }, (_, i) => Math.round(c) - 15 + i).map((m) => ({ m, a: mark + (m - c) * 3.4 }))
  })
  const hourText = (h: number) => {
    const p = clockParts(mod(h, 24) * 60, hour12)
    return hour12 ? `${p.h}${p.suffix[0].toLowerCase()}` : pad(p.h)
  }
</script>

<div class="tk thumb">
  <output>{clock(value, hour12)}</output>
  <svg
    viewBox="0 0 300 290"
    {...slider({ label: 'Thumb wheels', value, min: 0, max: 1439, text: clock(value, hour12), step: 1, big: 60, wrap: true, set })}
    {@attach drag({
      start: (p) => {
        const r = Math.hypot(p.x - px, p.y - PY)
        if (r < 70 || r > 285) return false
        on = r > 185 ? 'minute' : 'hour'
        raw = on === 'minute' ? now.m : now.h24
        last = angleAt(p, px, PY)
      },
      move: (p) => {
        const a = angleAt(p, px, PY)
        raw -= turn(last, a) / (on === 'minute' ? 3.4 : 19)
        last = a
        set(on === 'minute' ? now.h24 * 60 + mod(Math.round(raw), 60) : mod(Math.round(raw), 24) * 60 + now.m)
      },
      end: () => (on = null),
    })}
  >
    <circle cx={px} cy={PY} r="276" fill="var(--tk-soft)" />
    <circle cx={px} cy={PY} r="182" fill="var(--tk-surface)" />
    <circle cx={px} cy={PY} r="84" fill="var(--tk-soft)" />
    <!-- The mark: both chosen values sit on it. -->
    <line x1={polar(px, PY, 84, mark).x} y1={polar(px, PY, 84, mark).y} x2={polar(px, PY, 276, mark).x} y2={polar(px, PY, 276, mark).y} class="mark" />
    {#each minutes as { m, a } (m)}
      {const p = $derived(polar(px, PY, 266, a))}
      {const q = $derived(polar(px, PY, mod(m, 5) ? 256 : 248, a))}
      <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} class="tick" />
      {#if mod(m, 5) === 0 && Math.abs(a - mark) > 8}
        {const t = $derived(polar(px, PY, 226, a))}
        <text x={t.x} y={t.y}>{pad(mod(m, 60))}</text>
      {/if}
    {/each}
    {#each hours as { h, a } (h)}
      {const t = $derived(polar(px, PY, 134, a))}
      {#if Math.abs(a - mark) > 10}<text x={t.x} y={t.y}>{hourText(h)}</text>{/if}
    {/each}
    {#each [{ r: 226, t: pad(now.m), k: 'minute' }, { r: 134, t: hourText(now.h24), k: 'hour' }] as b}
      {const p = $derived(polar(px, PY, b.r, mark))}
      <circle cx={p.x} cy={p.y} r="25" class={['chip', { held: on === b.k }]} />
      <text x={p.x} y={p.y} class="chosen">{b.t}</text>
    {/each}
  </svg>
  <button class={{ left }} onclick={() => (flipped = !flipped)}>{left ? 'Right hand' : 'Left hand'}</button>
</div>

<style>
  .thumb {
    position: relative;
    width: 300px;
    overflow: hidden;
    border-radius: 18px;
    background: var(--tk-surface);
  }
  svg {
    overflow: hidden !important;
  }
  output {
    position: absolute;
    top: 12px;
    left: 16px;
    font-size: min(26px, 8cqw);
    font-weight: 700;
    z-index: 1;
    pointer-events: none;
  }
  .thumb:has(button.left) output {
    left: auto;
    right: 16px;
  }
  button {
    position: absolute;
    left: 14px;
    top: 46px;
    height: 32px;
    font-size: 13px;
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  button.left {
    left: auto;
    right: 14px;
  }
  text {
    font-size: 19px;
    opacity: 0.8;
  }
  .tick {
    stroke: var(--tk-ink);
    stroke-width: 1.5;
    opacity: 0.55;
  }
  .mark {
    stroke: var(--tk-accent);
    stroke-width: 3;
  }
  .chip {
    fill: var(--tk-accent);
    transition: r 0.15s;
  }
  .chip.held {
    r: 29px;
  }
  .chosen {
    fill: var(--tk-on-accent);
    font-size: 22px;
    font-weight: 700;
    opacity: 1;
  }
</style>
