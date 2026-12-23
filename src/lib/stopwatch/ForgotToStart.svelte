<script lang="ts">
  import { now } from 'svelte-time'
  import { drag, slider } from '../core/gestures'
  import { cueChange } from '../core/feedback.svelte'
  import { StopwatchTimer } from '../core/timers.svelte'
  import { clamp, clock, delta, hms, human, nowMinutes } from '../core/time'

  let { timer = new StopwatchTimer(), hour12 = true }: { timer?: StopwatchTimer; hour12?: boolean } = $props()

  // The right edge is now. The bar reaches back to when you really started, and that end can be dragged.
  let width = $state(320)
  let held = $state<number | null>(null)
  let from = $state(0)
  const windowMin = $derived(held ?? [30, 60, 120, 240, 480, 960].find((w) => timer.elapsed / 60 < w * 0.8) ?? 1440)
  const px = $derived(width / windowMin)
  const minute = $derived(nowMinutes(now(10_000).toDate()))
  const started = $derived(minute - timer.elapsed / 60)
  const every = $derived(windowMin / 6)

  function set(sec: number) {
    sec = clamp(sec, 0, 86400)
    cueChange(timer.elapsed, sec, 3600)
    timer.adjust(sec)
  }
</script>

<div class="tk forgot" bind:clientWidth={width}>
  <div class="top">
    <output>{hms(Math.floor(timer.elapsed))}</output>
    <button class="go" onclick={() => timer.toggle()}>{timer.running ? 'Stop' : 'Start'}</button>
  </div>
  <div class="line">
    {#each { length: 5 } as _, i}
      <i style:right="{((i + 1) / 6) * 100}%"><span>−{human((i + 1) * every * 60)}</span></i>
    {/each}
    <div class={['bar', { running: timer.running }]} style:width="{Math.min(width, (timer.elapsed / 60) * px)}px"></div>
    <div
      class="pin"
      style:right="{Math.min(width - 14, (timer.elapsed / 60) * px)}px"
      {...slider({ label: 'When you started', value: Math.round(timer.elapsed / 60), min: 0, max: 1440, text: `started ${clock(started, hour12)}, ${human(timer.elapsed)} ago`, step: 1, big: 15, set: (m) => set(m * 60) })}
      {@attach drag({
        start: () => {
          held = windowMin
          from = timer.elapsed
        },
        move: (p) => {
          const sec = from - (p.px / px) * 60
          set(Math.round(sec / 60) * 60)
        },
        end: () => (held = null),
      })}
    ></div>
  </div>
  <p>{timer.elapsed >= 30 ? `Started ${clock(started, hour12)}` : 'Forgot to start? Drag the pin back.'}{#if held !== null && Math.abs(timer.elapsed - from) > 30}<b>{delta(Math.round((timer.elapsed - from) / 60) * 60)}</b>{/if}</p>
  <div class="chips">
    {#each [5, 15, 30] as m}<button onclick={() => set(timer.elapsed + m * 60)}>{m} min earlier</button>{/each}
  </div>
</div>

<style>
  .forgot {
    width: 330px;
  }
  .top {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  output {
    font-size: min(46px, 14cqw);
    font-weight: 700;
  }
  .go {
    height: 46px;
    padding: 0 22px;
    border-radius: 23px;
    font-weight: 700;
    background: var(--tk-ink);
    color: var(--tk-surface);
  }
  .line {
    position: relative;
    height: 64px;
    margin: 34px 0 34px;
    background: var(--tk-surface);
    border-radius: 10px;
  }
  i {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 1.5px;
    background: var(--tk-line);
    font-style: normal;
  }
  i span {
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translate(-50%, 4px);
    white-space: nowrap;
    font-size: 13px;
    color: var(--tk-dim);
  }
  i:nth-child(even) span {
    display: none;
  }
  .bar {
    position: absolute;
    right: 0;
    top: 0;
    bottom: 0;
    border-radius: 6px 10px 10px 6px;
    background: var(--tk-accent);
  }
  .bar.running::after {
    content: '';
    position: absolute;
    right: 0;
    inset-block: 0;
    width: 5px;
    background: var(--tk-ink);
    animation: beat 1s steps(1) infinite;
  }
  @keyframes beat {
    50% {
      opacity: 0.2;
    }
  }
  .pin {
    position: absolute;
    top: -14px;
    bottom: -6px;
    width: 44px;
    margin-right: -22px;
  }
  .pin::before {
    content: '';
    position: absolute;
    left: 20px;
    top: 10px;
    bottom: 0;
    width: 4px;
    background: var(--tk-ink);
  }
  .pin::after {
    content: '';
    position: absolute;
    left: 9px;
    top: -4px;
    width: 26px;
    height: 26px;
    border-radius: 50% 50% 50% 0;
    rotate: -45deg;
    background: var(--tk-ink);
  }
  p {
    margin: 0 0 12px;
    font-size: 16px;
    font-weight: 600;
  }
  p b {
    margin-left: 8px;
    padding: 2px 8px;
    border-radius: 10px;
    background: var(--tk-ink);
    color: var(--tk-surface);
  }
  .chips {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
  }
  .chips button {
    height: 38px;
    padding: 0 12px;
    border-radius: 19px;
    font-size: 14px;
    font-weight: 600;
    background: var(--tk-surface);
  }
  @media (prefers-reduced-motion: reduce) {
    .bar.running::after {
      animation: none;
    }
  }
</style>
