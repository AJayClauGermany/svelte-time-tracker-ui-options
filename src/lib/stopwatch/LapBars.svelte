<script lang="ts">
  import { StopwatchTimer } from '../core/timers.svelte'
  import { hms } from '../core/time'

  let { timer = new StopwatchTimer() }: { timer?: StopwatchTimer } = $props()

  const laps = $derived(timer.laps.map((t, i) => t - (timer.laps[i - 1] ?? 0)))
  const current = $derived(timer.elapsed - (timer.laps.at(-1) ?? 0))
  const longest = $derived(Math.max(current, ...laps, 1))
  const best = $derived(laps.length > 1 ? Math.min(...laps) : -1)
  const short = (s: number) => (longest < 60 ? `${s.toFixed(1)} s` : hms(Math.floor(s)))
</script>

<div class="tk laps">
  <!-- The whole field is the lap button, so it can be hit without looking. -->
  <button class="field" onclick={() => (timer.running ? timer.lap() : timer.start())} aria-label={timer.running ? 'Lap' : 'Start'}>
    <span class="bar live" style:width="{Math.max(30, (current / longest) * 100)}%"><b>{laps.length + 1}</b>{short(current)}</span>
    {#each laps.toReversed().slice(0, 5) as l, i (laps.length - i)}
      <span class={['bar', { best: l === best }]} style:width="{Math.max(30, (l / longest) * 100)}%"><b>{laps.length - i}</b>{short(l)}{l === best ? ' fastest' : ''}</span>
    {/each}
    <em>{timer.running ? 'Tap anywhere for a lap' : timer.elapsed ? 'Tap to carry on' : 'Tap to start'}</em>
  </button>
  <div class="foot">
    <output>{hms(Math.floor(timer.elapsed))}</output>
    <button disabled={!timer.elapsed} onclick={() => (timer.running ? timer.pause() : timer.reset())}>{timer.running ? 'Stop' : 'Clear'}</button>
  </div>
</div>

<style>
  .laps {
    width: 320px;
  }
  .field {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    width: 100%;
    height: 250px;
    padding: 10px !important;
    border-radius: 16px;
    background: var(--tk-surface) !important;
    overflow: hidden;
  }
  .field:active {
    background: var(--tk-soft) !important;
  }
  .bar {
    flex: none;
    display: flex;
    align-items: center;
    gap: 10px;
    height: 32px;
    padding: 0 10px;
    border-radius: 8px;
    background: var(--tk-line);
    font-size: 16px;
    font-weight: 600;
    white-space: nowrap;
  }
  .live {
    height: 44px;
    font-size: 21px;
    background: var(--tk-accent);
    color: var(--tk-on-accent);
  }
  .best {
    background: var(--tk-ink);
    color: var(--tk-surface);
  }
  .bar b {
    opacity: 0.6;
  }
  em {
    margin: auto auto 2px;
    font-style: normal;
    font-size: 14px;
    color: var(--tk-dim);
  }
  .foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 8px;
  }
  output {
    font-size: 30px;
    font-weight: 700;
  }
  .foot button {
    height: 42px;
    padding: 0 20px;
    border-radius: 21px;
    font-weight: 650;
    background: var(--tk-ink);
    color: var(--tk-surface);
  }
  button:disabled {
    opacity: 0.35;
    cursor: default;
  }
</style>
