<script lang="ts">
  import { DetentText } from 'svelte-detent'
  import { now, relativeTime } from 'svelte-time'
  import { holdRepeat } from '../core/gestures'
  import { cueChange } from '../core/feedback.svelte'
  import { clock, delta, mod, nowMinutes, turn } from '../core/time'

  let { value = $bindable(540), hour12 = true }: { value?: number; hour12?: boolean } = $props()

  let undo = $state<number[]>([])
  const steps = [60, 15, 5, 1]

  function set(next: number, keep = true) {
    next = mod(next, 1440)
    if (next === value) return
    if (keep) undo = [...undo.slice(-40), value]
    cueChange(value, next)
    value = next
  }
  // The coming moment this time stands for: today if it is still ahead, otherwise tomorrow.
  const when = $derived.by(() => {
    const d = now(30_000).toDate()
    const t = new Date(d)
    t.setHours(0, value, 0, 0)
    if (t < d) t.setDate(t.getDate() + 1)
    return t
  })
  const last = $derived(undo.length ? turn(undo.at(-1)! / 4, value / 4) * 4 : 0)
</script>

<div class="tk nudge">
  <output><DetentText text={clock(value, hour12)} rollDirection={last < 0 ? 'down' : 'up'} /></output>
  <p>{relativeTime(when, { from: now(30_000) })}</p>
  <div class="grid">
    {#each steps as s}
      <button aria-label="Later by {delta(s * 60)}" {@attach holdRepeat(() => set(value + s))}>+{s === 60 ? '1h' : s}</button>
    {/each}
    {#each steps as s}
      <button aria-label="Earlier by {delta(s * 60)}" {@attach holdRepeat(() => set(value - s))}>−{s === 60 ? '1h' : s}</button>
    {/each}
  </div>
  <div class="row">
    <button onclick={() => set(nowMinutes())}>Now</button>
    <button onclick={() => set(Math.ceil((value + 1) / 15) * 15)}>Next quarter</button>
    <button disabled={!undo.length} onclick={() => { const v = undo.at(-1)!; undo = undo.slice(0, -1); set(v, false) }}>Undo</button>
  </div>
</div>

<style>
  .nudge {
    width: 290px;
    text-align: center;
  }
  output {
    font-size: min(52px, 17cqw);
    font-weight: 700;
    line-height: 1.1;
  }
  p {
    margin: 0 0 12px;
    color: var(--tk-dim);
    font-size: 15px;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 4px;
  }
  .grid button {
    height: 48px;
    border-radius: 8px;
    background: var(--tk-surface);
    font-size: 18px;
    font-weight: 650;
  }
  .grid button:active {
    background: var(--tk-accent);
    color: var(--tk-on-accent);
  }
  .grid button:nth-child(-n + 4) {
    border-top-left-radius: 16px;
    border-top-right-radius: 16px;
  }
  .grid button:nth-child(n + 5) {
    border-bottom-left-radius: 16px;
    border-bottom-right-radius: 16px;
  }
  .row {
    display: flex;
    justify-content: center;
    gap: 6px;
    margin-top: 10px;
  }
  .row button {
    height: 36px;
    padding: 0 min(12px, 3.5cqw);
    white-space: nowrap;
    border-radius: 18px;
    font-size: 14px;
    font-weight: 600;
    background: var(--tk-soft);
  }
  button:disabled {
    opacity: 0.4;
    cursor: default;
  }
</style>
