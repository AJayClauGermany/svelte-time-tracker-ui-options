<script lang="ts">
  import { DetentText } from 'svelte-detent'
  import { human, span } from '../lib'
  import { app } from './app.svelte'
  import type { sections } from './catalog'
  import Settings from './Settings.svelte'

  let { section }: { section: (typeof sections)[number] } = $props()

  // The band is itself a picture of the value: the dark field is the part of the day, or of the hour, that it covers.
  const fields = $derived.by((): [number, number][] => {
    switch (section.id) {
      case 'time':
        return [[0, app.time / 1440]]
      case 'duration':
        return [[0, Math.min(1, app.duration / 14400)]]
      case 'countdown':
        return [[0, app.countdown.remaining / 3600]]
      case 'stopwatch':
        return [[0, (app.stopwatch.elapsed % 60) / 60]]
      case 'range': {
        const a = app.start / 1440
        const n = span(app.start, app.end) / 1440
        return a + n > 1 ? [[a, 1], [0, a + n - 1]] : [[a, a + n]]
      }
    }
  })
  const scale = { time: ['midnight', 'noon', 'midnight'], duration: ['0', '2 h', '4 h'], countdown: ['0', '30 min', '60 min'], stopwatch: ['0 s', '30 s', '60 s'], range: ['midnight', 'noon', 'midnight'] }
  const live = $derived(section.id === 'countdown' || section.id === 'stopwatch')
  const timer = $derived(section.id === 'countdown' ? app.countdown : app.stopwatch)
</script>

<header class="band {section.id}">
  {#each fields as [a, b]}<div class="field" style:left="{a * 100}%" style:width="{(b - a) * 100}%"></div>{/each}
  <div class="wrap in">
    <h1>{section.title}</h1>
    <p class="intro">{section.intro}</p>
    <div class={['value', { long: section.id === 'range' }]}>
      {#if live}{app.text(section.id)}{:else}<DetentText text={app.text(section.id)} />{/if}
      {#if section.id === 'range'}<span class="len">{human(span(app.start, app.end) * 60)}</span>{/if}
    </div>
    <div class="row">
      {#if live}
        <button class="go" onclick={() => timer.toggle()}>{timer.running ? 'Pause all' : 'Start all'}</button>
        <button class="go ghost" onclick={() => timer.reset()}>Reset</button>
      {/if}
      <Settings kind={section.id} />
    </div>
  </div>
  <div class="scale" aria-hidden="true">{#each scale[section.id] as s}<span>{s}</span>{/each}</div>
</header>

<style>
  .band {
    position: relative;
    overflow: hidden;
    background: var(--tk-band);
    color: var(--tk-on-band);
  }
  .field {
    position: absolute;
    inset-block: 0;
    background: color-mix(in oklab, var(--tk-band) 82%, #000);
  }
  .in {
    position: relative;
    padding-block: clamp(22px, 3.4vw, 44px) 40px;
  }
  h1 {
    margin: 0;
    font-size: clamp(22px, 2.6vw, 32px);
    line-height: 1.1;
    font-weight: 750;
  }
  .intro {
    margin: 6px 0 0;
    max-width: 60ch;
  }
  .value {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    column-gap: 0.25em;
    margin: clamp(6px, 1.5vw, 18px) 0 clamp(10px, 1.6vw, 20px);
    font-size: clamp(76px, 17vw, 232px);
    line-height: 0.98;
    letter-spacing: -0.02em;
    font-weight: 800;
    font-stretch: 72%;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .value.long {
    font-size: clamp(42px, 9.6vw, 132px);
    line-height: 1.1;
  }
  .len {
    font-size: 0.5em;
    letter-spacing: 0;
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .row :global(.seg) {
    --seg: var(--tk-on-band);
    --seg-on: var(--tk-band);
  }
  .go {
    height: 44px;
    padding: 0 20px;
    border-radius: 22px;
    background: var(--tk-on-band);
    color: var(--tk-band);
    font-weight: 700;
  }
  .stopwatch .go,
  .stopwatch .row {
    --tk-band: #ffc700;
  }
  .ghost {
    background: none;
    color: inherit;
    box-shadow: inset 0 0 0 2px currentColor;
    margin-right: 10px;
  }
  .scale {
    position: absolute;
    inset: auto 8px 6px;
    display: flex;
    justify-content: space-between;
    font-size: 13px;
    font-weight: 600;
  }
</style>
