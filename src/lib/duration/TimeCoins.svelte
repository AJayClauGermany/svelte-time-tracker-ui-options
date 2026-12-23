<script lang="ts">
  import { flip } from 'svelte/animate'
  import { fly, scale } from 'svelte/transition'
  import { cue, cueChange } from '../core/feedback.svelte'
  import { human } from '../core/time'

  let { value = $bindable(1500), max = 43200 }: { value?: number; max?: number } = $props()

  // Area grows with worth, so an hour looks like more than a minute.
  const kinds = [
    { min: 60, label: '1 h', size: 62 },
    { min: 15, label: '15', size: 48 },
    { min: 5, label: '5', size: 38 },
    { min: 1, label: '1', size: 28 },
  ]
  let id = 0
  let tray = $state<{ id: number; min: number }[]>([])
  const sum = (t: { min: number }[]) => t.reduce((s, c) => s + c.min, 0) * 60

  /** Fewest coins that make up a value. */
  function change(sec: number) {
    let left = Math.round(sec / 60)
    const out: { id: number; min: number }[] = []
    for (const k of kinds) for (; left >= k.min; left -= k.min) out.push({ id: id++, min: k.min })
    return out
  }
  $effect.pre(() => {
    if (Math.round(sum(tray) / 60) !== Math.round(value / 60)) tray = change(value)
  })
  function put(next: { id: number; min: number }[]) {
    next.sort((a, b) => b.min - a.min || a.id - b.id)
    tray = next
    cueChange(value, sum(next), 3600)
    value = sum(next)
  }
  const kind = (min: number) => kinds.find((k) => k.min === min)!
  const loose = $derived(change(value).length < tray.length)
</script>

<div class="tk coins">
  <div class="tray">
    {#each tray as c (c.id)}
      <button
        class="coin k{c.min}"
        style:--d="{kind(c.min).size * 0.86}px"
        animate:flip={{ duration: 160 }}
        in:fly={{ y: 90, duration: 180 }}
        out:scale={{ duration: 120 }}
        aria-label="Remove {human(c.min * 60)}"
        onclick={() => put(tray.filter((x) => x.id !== c.id))}>{kind(c.min).label}</button
      >
    {:else}
      <p>Tap a coin to add time</p>
    {/each}
  </div>
  <div class="total">
    <b>{human(value)}</b>
    {#if loose}<button onclick={() => { tray = change(value); cue('press') }}>Tidy up</button>{/if}
    {#if tray.length}<button onclick={() => put([])}>Empty</button>{/if}
  </div>
  <div class="purse">
    {#each kinds as k (k.min)}
      <button
        class="coin k{k.min}"
        style:--d="{k.size}px"
        aria-label="Add {human(k.min * 60)}"
        onclick={() => (value + k.min * 60 > max ? cue('limit') : put([...tray, { id: id++, min: k.min }]))}>{k.label}</button
      >
    {/each}
  </div>
</div>

<style>
  .coins {
    width: 310px;
  }
  .tray {
    display: flex;
    flex-wrap: wrap;
    align-content: flex-start;
    align-items: center;
    gap: 4px;
    height: 158px;
    padding: 12px;
    overflow-y: auto;
    border-radius: 16px;
    background: var(--tk-surface);
  }
  .tray p {
    margin: auto;
    color: var(--tk-dim);
  }
  .coin {
    flex: none;
    width: var(--d);
    height: var(--d);
    border-radius: 50% !important;
    font-size: calc(var(--d) * 0.34) !important;
    font-weight: 750 !important;
    box-shadow: inset 0 0 0 calc(var(--d) * 0.07) rgb(0 0 0 / 0.18), 0 2px 0 rgb(0 0 0 / 0.25);
  }
  .coin:active {
    translate: 0 2px;
    box-shadow: inset 0 0 0 calc(var(--d) * 0.07) rgb(0 0 0 / 0.18);
  }
  .k60 {
    background: #ffc93c !important;
    color: #3b2800 !important;
  }
  .k15 {
    background: #cfd4dd !important;
    color: #1f2630 !important;
  }
  .k5 {
    background: #e59a5c !important;
    color: #351600 !important;
  }
  .k1 {
    background: #a8653a !important;
    color: #fff !important;
  }
  .total {
    display: flex;
    align-items: center;
    gap: 10px;
    height: 50px;
    font-size: 24px;
  }
  .total b {
    flex: 1;
  }
  .total button {
    height: 34px;
    padding: 0 12px;
    border-radius: 17px;
    font-size: 14px;
    font-weight: 600;
    background: var(--tk-soft);
  }
  .purse {
    display: flex;
    justify-content: space-around;
    align-items: center;
  }
  .purse .coin {
    position: relative;
  }
  .purse .coin::after {
    content: '';
    position: absolute;
    inset: 50%;
    translate: -50% -50%;
    width: 44px;
    height: 44px;
  }
</style>
