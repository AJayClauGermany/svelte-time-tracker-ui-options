<script lang="ts">
  import { drag, slider, type DragPoint } from '../core/gestures'
  import { cueChange } from '../core/feedback.svelte'
  import { CountdownTimer } from '../core/timers.svelte'
  import { hms, human } from '../core/time'

  let { timer = new CountdownTimer() }: { timer?: CountdownTimer } = $props()

  // Sixty windows, one per minute, filled building by building from the street up.
  const buildings = [
    { x: 14, cols: 2, rows: 6, c: '#2b3566' },
    { x: 70, cols: 3, rows: 8, c: '#38427a' },
    { x: 146, cols: 2, rows: 5, c: '#2b3566' },
    { x: 202, cols: 2, rows: 7, c: '#38427a' },
  ]
  const windows = buildings.flatMap((b) =>
    Array.from({ length: b.cols * b.rows }, (_, i) => ({ x: b.x + 9 + (i % b.cols) * 20, y: 244 - Math.floor(i / b.cols) * 22 })),
  )
  const lit = $derived(Math.ceil(Math.min(3600, timer.remaining) / 60))
  let taps = 0

  function set(sec: number) {
    if (sec === timer.duration && !timer.active) return
    cueChange(timer.remaining, sec, 300)
    timer.set(sec)
  }
  function near(p: DragPoint) {
    let best = 0
    let d = Infinity
    windows.forEach((w, i) => {
      const e = Math.hypot(w.x + 6 - p.x, w.y + 7 - p.y)
      if (e < d) ((d = e), (best = i))
    })
    set((best + 1) * 60)
  }
</script>

<svg
  class="tk"
  viewBox="0 0 270 290"
  {...slider({ label: 'Lit windows, one per minute', value: lit, min: 0, max: 60, text: `${human(Math.ceil(timer.remaining))}${timer.running ? ' left' : ''}`, step: 1, big: 5, set: (n) => set(n * 60) })}
  onkeyup={(e) => e.key === 'Enter' && timer.toggle()}
  {@attach drag({
    start: (p) => {
      if (p.y > 262 || p.y < 60) taps = 1
      else {
        taps = 0
        near(p)
      }
    },
    move: (p) => !taps && near(p),
    end: () => taps && timer.toggle(),
  })}
>
  <rect width="270" height="290" rx="18" fill="#121734" />
  <circle cx="232" cy="38" r="17" fill="#f3ecd2" />
  <circle cx="225" cy="33" r="15" fill="#121734" />
  <text x="16" y="34" class="big">{hms(Math.ceil(timer.remaining))}</text>
  {#each buildings as b}
    <rect x={b.x} y={252 - b.rows * 22 + 8} width={b.cols * 20 + 10} height={b.rows * 22 + 12} fill={b.c} />
  {/each}
  {#each windows as w, i}
    <rect x={w.x} y={w.y} width="12" height="14" rx="1.5" class={['win', { lit: i < lit, last: timer.running && i === lit - 1 }]} />
  {/each}
  <rect y="264" width="270" height="26" fill="#0a0d20" />
  <text x="135" y="278" class="do">{timer.running ? 'Pause' : timer.done ? 'Good night. Light it again' : 'Lights out, one a minute'}</text>
</svg>

<style>
  svg {
    width: 290px;
    border-radius: 18px;
    overflow: hidden !important;
  }
  .win {
    fill: #1a2046;
    transition: fill 0.35s;
  }
  .win.lit {
    fill: #ffd467;
  }
  .win.last {
    animation: flicker 1.7s steps(1) infinite;
  }
  @keyframes flicker {
    44% {
      fill: #a5823a;
    }
    50% {
      fill: #ffd467;
    }
    56% {
      fill: #7d6332;
    }
    60% {
      fill: #ffd467;
    }
  }
  text {
    fill: #fff;
  }
  .big {
    text-anchor: start;
    font-size: 32px;
    font-weight: 750;
  }
  .do {
    font-size: 14px;
  }
</style>
