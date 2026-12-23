<script lang="ts">
  import { drag, slider } from '../core/gestures'
  import { cue, cueChange } from '../core/feedback.svelte'
  import { StopwatchTimer } from '../core/timers.svelte'
  import { clamp, hms, human } from '../core/time'

  let {
    timer = new StopwatchTimer(),
    tasks = ['Design', 'Build', 'Email', 'Break'],
  }: { timer?: StopwatchTimer; tasks?: string[] } = $props()

  // Tapping a task closes the running one and opens the next, so there is never a gap to fix.
  let parts = $state<{ task: number; at: number }[]>([{ task: 0, at: 0 }])
  let width = $state(320)
  let base = 0
  const colours = ['#1f4bff', '#e8402a', '#00906d', '#8a8f9c']

  const total = $derived(Math.max(1, timer.elapsed))
  const shown = $derived(
    parts.filter((p, i) => i === 0 || p.at <= timer.elapsed).map((p, i, all) => ({ ...p, end: all[i + 1]?.at ?? timer.elapsed })),
  )
  const now = $derived(shown.at(-1)?.task ?? 0)
  const sums = $derived(tasks.map((_, t) => shown.filter((p) => p.task === t).reduce((s, p) => s + p.end - p.at, 0)))

  $effect(() => {
    if (timer.elapsed === 0 && parts.length > 1) parts = [{ task: parts.at(-1)!.task, at: 0 }]
  })
  function tap(t: number) {
    if (t === now) return timer.toggle()
    cue('major')
    const at = timer.elapsed
    // Swapping before any time has passed replaces the entry instead of leaving an empty one.
    if (at - (shown.at(-1)?.at ?? 0) < 0.5) parts = [...shown.slice(0, -1).map(({ task, at }) => ({ task, at })), { task: t, at: shown.at(-1)?.at ?? 0 }]
    else parts = [...shown.map(({ task, at }) => ({ task, at })), { task: t, at }]
    if (!timer.running) timer.start()
  }
  function shift(i: number, at: number) {
    const lo = shown[i - 1].at
    const next = clamp(at, lo, shown[i].end)
    cueChange(Math.floor(parts[i].at / 60), Math.floor(next / 60), 60)
    parts[i].at = next
  }
</script>

<div class="tk switch">
  <div class="tasks">
    {#each tasks as t, i}
      <button class={{ on: now === i, run: now === i && timer.running }} style:--c={colours[i % 4]} aria-pressed={now === i && timer.running} onclick={() => tap(i)}>
        <span>{t}</span><b>{hms(Math.floor(sums[i]))}</b>
      </button>
    {/each}
  </div>
  <div class="ribbon" bind:clientWidth={width}>
    {#each shown as p, i (i)}
      <i style:left="{(p.at / total) * 100}%" style:width="{((p.end - p.at) / total) * 100}%" style:background={colours[p.task % 4]}></i>
    {/each}
    {#each shown as p, i (i)}
      {#if i}
        <div
          class="cut"
          style:left="{(p.at / total) * 100}%"
          {...slider({ label: `Switch to ${tasks[p.task]}`, value: Math.round(p.at), min: 0, max: Math.round(timer.elapsed), text: human(p.at), step: 10, big: 60, set: (v) => shift(i, v) })}
          {@attach drag({
            start: () => {
              base = parts[i].at
            },
            move: (e) => shift(i, base + (e.px / width) * total),
          })}
        ></div>
      {/if}
    {/each}
  </div>
  <p>
    {#if shown.length > 1}Switched late? Drag the cut.{:else}Tap a task to switch. Tap it again to pause.{/if}
    {#if timer.elapsed}<button onclick={() => timer.reset()}>Clear</button>{/if}
  </p>
</div>

<style>
  .switch {
    width: 330px;
  }
  .tasks {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
  }
  .tasks button {
    display: grid;
    gap: 2px;
    text-align: left;
    padding: 12px 14px;
    border-radius: 14px;
    background: var(--tk-surface);
    font-size: 16px;
    box-shadow: inset 0 0 0 3px transparent;
  }
  .tasks b {
    font-size: 22px;
  }
  .tasks .on {
    box-shadow: inset 0 0 0 3px var(--c);
  }
  .tasks .run {
    background: var(--c);
    color: #fff;
  }
  .ribbon {
    position: relative;
    height: 48px;
    margin-top: 14px;
    border-radius: 10px;
    background: var(--tk-surface);
  }
  i {
    position: absolute;
    inset-block: 0;
    border-radius: 4px;
  }
  .cut {
    position: absolute;
    inset-block: -6px;
    width: 32px;
    margin-left: -16px;
  }
  .cut::before {
    content: '';
    position: absolute;
    left: 13px;
    inset-block: 0;
    width: 6px;
    border-radius: 3px;
    background: var(--tk-ink);
    box-shadow: 0 0 0 2px var(--tk-surface);
  }
  p {
    display: flex;
    justify-content: space-between;
    margin: 12px 0 0;
    font-size: 14px;
  }
  p button {
    text-decoration: underline;
    text-underline-offset: 3px;
    padding: 0 6px;
  }
</style>
