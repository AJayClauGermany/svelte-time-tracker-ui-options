<script lang="ts">
  import { angleAt, drag, slider } from '../core/gestures'
  import { cueChange } from '../core/feedback.svelte'
  import { CountdownTimer } from '../core/timers.svelte'
  import { clamp, hms, human, polar, turn, wedge } from '../core/time'

  let { timer = new CountdownTimer() }: { timer?: CountdownTimer } = $props()

  const C = 140
  let raw = 0
  let last = 0
  const left = $derived(Math.min(3600, timer.remaining))

  function set(sec: number) {
    if (sec === timer.remaining && !timer.running) return
    cueChange(timer.remaining, sec, 300)
    timer.set(sec)
  }
</script>

<svg
  class="tk"
  viewBox="0 0 280 280"
  {...slider({ label: 'Time left', value: Math.round(left), min: 0, max: 3600, text: `${human(Math.ceil(left))} left`, step: 60, big: 300, set })}
  onkeyup={(e) => e.key === 'Enter' && timer.toggle()}
  {@attach drag({
    start: (p) => {
      if (Math.hypot(p.x - C, p.y - C) < 38) return
      last = angleAt(p, C, C)
      const near = Math.abs(turn(last, left / 10)) < 20
      raw = near ? left : last * 10
      if (!near) set(Math.round(raw / 60) * 60)
    },
    move: (p) => {
      if (Math.hypot(p.x - p.dx - C, p.y - p.dy - C) < 38) return
      const a = angleAt(p, C, C)
      raw = clamp(raw + turn(last, a) * 10, 0, 3600)
      last = a
      set(Math.round(raw / 60) * 60)
    },
    end: (p, moved) => {
      if (!moved && Math.hypot(p.x - C, p.y - C) < 38) timer.toggle()
    },
  })}
>
  <rect width="280" height="280" rx="36" fill="var(--tk-surface)" />
  {#each { length: 60 } as _, m}
    {const a = $derived(polar(C, C, 108, m * 6))}
    {const b = $derived(polar(C, C, m % 5 ? 112 : 116, m * 6))}
    <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke-width={m % 5 ? 1.5 : 3} />
  {/each}
  {#each { length: 12 } as _, i}
    {const t = $derived(polar(C, C, 127, i * 30))}
    <text x={t.x} y={t.y}>{i * 5}</text>
  {/each}
  {#if left >= 3599.5}<circle cx={C} cy={C} r="103" class="disc" />{:else}<path d={wedge(C, C, 103, 0, left / 10)} class="disc" />{/if}
  {#if !timer.running}
    {const h = $derived(polar(C, C, 88, left / 10))}
    <circle cx={h.x} cy={h.y} r="11" class="grip" />
  {/if}
  <circle cx={C} cy={C} r="36" class="hub" />
  <text x={C} y={C - 5} class="now">{hms(Math.ceil(left))}</text>
  <text x={C} y={C + 15} class="do">{timer.running ? 'pause' : 'start'}</text>
</svg>

<style>
  svg {
    width: 290px;
  }
  line {
    stroke: var(--tk-ink);
  }
  .disc {
    fill: var(--tk-accent);
  }
  .grip {
    fill: var(--tk-surface);
    stroke: var(--tk-ink);
    stroke-width: 3;
  }
  .hub {
    fill: var(--tk-ink);
  }
  text {
    font-size: 14px;
  }
  .now,
  .do {
    fill: var(--tk-surface);
  }
  .now {
    font-size: 19px;
    font-weight: 750;
  }
  .do {
    font-size: 13px;
  }
</style>
