<script lang="ts">
  import { angleAt, drag, slider } from '../core/gestures'
  import { cueChange } from '../core/feedback.svelte'
  import { CountdownTimer } from '../core/timers.svelte'
  import { clamp, hms, human, polar, turn } from '../core/time'

  let { timer = new CountdownTimer() }: { timer?: CountdownTimer } = $props()

  let raw = 0
  let last = 0
  let held = $state(false)
  const left = $derived(Math.min(3600, timer.remaining))
  const deg = $derived(left / 10)

  function set(sec: number) {
    cueChange(timer.remaining, sec, 300)
    timer.set(sec)
  }
</script>

<svg
  class="tk"
  viewBox="0 0 300 300"
  {...slider({ label: 'Wind-up timer', value: Math.round(left), min: 0, max: 3600, text: `${human(Math.ceil(left))}${timer.running ? ', running' : ''}`, step: 60, big: 300, set })}
  onkeyup={(e) => e.key === 'Enter' && timer.toggle()}
  {@attach drag({
    start: (p) => {
      raw = left
      last = angleAt(p, 150, 158)
      held = true
    },
    move: (p) => {
      const a = angleAt(p, 150, 158)
      const by = turn(last, a)
      last = a
      raw = clamp(raw + by * 10, 0, 3600)
      const next = Math.round(raw / 60) * 60
      if (next !== timer.remaining && (timer.duration !== next || timer.active)) set(next)
    },
    end: (_, moved) => {
      held = false
      // Let go and it runs, like the real thing. A tap on a running timer stops it.
      if (moved) timer.start()
      else timer.toggle()
    },
  })}
>
  <!-- Body and leaf: it is a tomato, as these timers are. -->
  <path d="M150 34C230 20 292 78 288 160S232 296 150 296 16 242 12 160 70 20 150 34Z" fill="#e8402a" />
  <path d="M150 34C230 20 292 78 288 160S232 296 150 296C230 270 262 220 258 152S216 40 150 34Z" fill="#c62d1b" />
  <path d="M150 40C128 22 104 22 88 34 108 42 118 52 150 48 182 52 192 42 212 34 196 22 172 22 150 40Z" fill="#2f8f3f" />
  <path d="M146 44C144 28 148 16 158 6L168 12C158 22 156 32 156 44Z" fill="#24742f" />
  <circle cx="150" cy="158" r="108" fill="#fff6ea" />
  <g transform="rotate({deg} 150 158)" class="ring">
    {#each { length: 60 } as _, m}
      {const a = $derived(polar(150, 158, 104, -m * 6))}
      {const b = $derived(polar(150, 158, m % 5 ? 97 : 90, -m * 6))}
      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke-width={m % 5 ? 1.5 : 3.5} />
      {#if m % 5 === 0}
        {const t = $derived(polar(150, 158, 77, -m * 6))}
        <text x={t.x} y={t.y} transform="rotate({-m * 6} {t.x} {t.y})">{m}</text>
      {/if}
    {/each}
    <!-- Grip -->
    <circle cx="150" cy="158" r="56" fill={held ? '#d3361f' : '#e8402a'} />
    <rect x="139" y="104" width="22" height="108" rx="11" fill="#fff6ea" />
    <rect x="147" y="108" width="6" height="24" rx="3" fill="#15161a" />
  </g>
  <path d="M150 62L141 44H159Z" fill="#15161a" />
  <g class="read">
    <rect x="108" y="250" width="84" height="34" rx="17" fill="#15161a" />
    <text x="150" y="268">{hms(Math.ceil(left))}</text>
  </g>
</svg>

<style>
  svg {
    width: 290px;
  }
  .ring line {
    stroke: #15161a;
  }
  .ring text {
    fill: #15161a;
    font-size: 19px;
    font-weight: 700;
  }
  .read text {
    fill: #fff;
    font-size: 20px;
  }
</style>
