<script lang="ts">
  import { cue, feedback, themes } from '../lib'
  import { app } from './app.svelte'
  import type { Kind } from './catalog'

  let { kind }: { kind?: Kind } = $props()
  const timed = $derived(kind === 'countdown' || kind === 'stopwatch')
  const canBuzz = typeof navigator !== 'undefined' && 'vibrate' in navigator
</script>

<div class="settings">
  <div class="seg" role="group" aria-label="Clock format">
    <button aria-pressed={app.hour12} onclick={() => (app.hour12 = true)}>12 h</button>
    <button aria-pressed={!app.hour12} onclick={() => (app.hour12 = false)}>24 h</button>
  </div>
  {#if timed}
    <div class="seg" role="group" aria-label="Clock speed">
      {#each [1, 10, 60] as r}<button aria-pressed={app.rate === r} onclick={() => app.setRate(r)}>{r === 1 ? 'Real time' : `${r}×`}</button>{/each}
    </div>
  {/if}
  <label>
    Colours
    <select bind:value={app.theme}>
      <option value="">Section</option>
      {#each Object.entries(themes) as [k, t]}<option value={k}>{t.name}</option>{/each}
    </select>
  </label>
  <label><input type="checkbox" bind:checked={feedback.sound} onchange={() => cue('press')} /> Clicks</label>
  {#if canBuzz}<label><input type="checkbox" bind:checked={feedback.haptics} onchange={() => cue('major')} /> Vibration</label>{/if}
</div>

<style>
  .settings {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 16px;
  }
  label {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    font-weight: 600;
    cursor: pointer;
  }
  select {
    height: 44px;
    padding: 0 10px;
    font: inherit;
    color: inherit;
    background: transparent;
    border: 2px solid currentColor;
    border-radius: 22px;
  }
  option {
    color: CanvasText;
    background: Canvas;
  }
  input {
    width: 20px;
    height: 20px;
    margin: 0;
    color: inherit;
    accent-color: currentColor;
  }
</style>
