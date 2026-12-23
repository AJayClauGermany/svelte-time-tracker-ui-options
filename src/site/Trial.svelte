<script lang="ts">
  import { untrack } from 'svelte'
  import { clock, cue, human } from '../lib'
  import { app, median } from './app.svelte'
  import type { Design } from './catalog'

  /** Time how long it takes to reach a random target. The clock starts at the first touch, not at the button. */
  let { design, busy, touched }: { design: Design; busy: boolean; touched: boolean } = $props()

  let phase = $state<'idle' | 'ready' | 'going' | 'done'>('idle')
  let goal = $state<number[]>([])
  let t0 = 0
  let took = $state(0)
  const runs = $derived(app.trials[design.id] ?? [])

  const pick = (lo: number, hi: number, step: number) => lo + step * Math.floor((Math.random() * (hi - lo)) / step)
  const words = $derived(
    design.kind === 'time' ? clock(goal[0], app.hour12)
    : design.kind === 'range' ? `${clock(goal[0], app.hour12)} – ${clock(goal[1], app.hour12)}`
    : human(goal[0]),
  )

  // Targets every control can reach: five-minute marks, or quarter hours for ranges.
  function begin() {
    if (design.kind === 'time') {
      app.time = pick(0, 1440, 5)
      do goal = [pick(0, 1440, 5)]
      while (Math.abs(goal[0] - app.time) < 60)
    } else if (design.kind === 'range') {
      app.start = 540
      app.end = 1020
      goal = [pick(360, 720, 15), pick(840, 1320, 15)]
      if (goal[0] === 540 && goal[1] === 1020) goal = [495, 1095]
    } else {
      const now = pick(5, 60, 5) * 60
      do goal = [pick(5, 60, 5) * 60]
      while (Math.abs(goal[0] - now) < 600)
      if (design.kind === 'duration') app.duration = now
      else app.countdown.set(now)
    }
    phase = 'ready'
  }
  $effect(() => {
    if (touched && untrack(() => phase) === 'ready') {
      t0 = performance.now()
      phase = 'going'
    }
  })
  const hit = $derived(
    design.kind === 'time' ? app.time === goal[0]
    : design.kind === 'range' ? app.start === goal[0] && app.end === goal[1]
    : (design.kind === 'duration' ? app.duration : app.countdown.duration) === goal[0],
  )
  // Passing over the target doesn't count: it has to hold still, with no finger down.
  $effect(() => {
    if (phase !== 'going' || !hit || busy) return
    const at = performance.now()
    const t = setTimeout(() => {
      took = (at - t0) / 1000
      app.trials[design.id] = [...runs, Math.round(took * 10) / 10].slice(-20)
      phase = 'done'
      cue('done')
    }, 450)
    return () => clearTimeout(t)
  })
</script>

<section class="trial">
  {#if phase === 'idle'}
    <p>Get a random target and see how long this control takes you to reach it.</p>
    <button class="big" onclick={begin}>Time me</button>
  {:else if phase === 'done'}
    <p class="goal">{took.toFixed(1)} s</p>
    <p>to reach {words}</p>
    <button class="big" onclick={begin}>Again</button>
  {:else}
    <p>Set it to</p>
    <p class="goal">{words}</p>
    <p>{phase === 'ready' ? 'The clock starts when you touch the control.' : 'Let go when it matches.'}</p>
    <button onclick={() => (phase = 'idle')}>Give up</button>
  {/if}
  {#if runs.length}<p class="runs">Your runs: {runs.slice(-6).map((r) => r.toFixed(1)).join(', ')} s. Typical {median(runs).toFixed(1)} s.</p>{/if}
</section>

<style>
  p {
    margin: 0 0 8px;
  }
  .goal {
    font-size: 40px;
    font-weight: 750;
    line-height: 1.1;
    font-variant-numeric: tabular-nums;
    font-stretch: 85%;
  }
  .runs {
    margin: 12px 0 0;
    color: var(--quiet);
  }
</style>
