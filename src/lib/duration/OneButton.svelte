<script lang="ts">
  import { cue, cueChange } from '../core/feedback.svelte'
  import { brief, arc, clamp, human } from '../core/time'

  let { value = $bindable(1500), max = 14400 }: { value?: number; max?: number } = $props()

  // The whole control is one press. Tap for a minute, hold to run, and each hold turns the direction round,
  // so overshooting is fixed by holding again.
  let dir = $state(1)
  let held = $state(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  let ran = false

  function add(sec: number) {
    const next = clamp(value + sec, 0, max)
    if (next === value) return cue('limit')
    cueChange(value, next, 3600)
    value = next
  }
  function press() {
    if (held) return
    held = true
    ran = false
    let n = 0
    const run = () => {
      ran = true
      n++
      const by = n > 24 ? 900 : n > 10 ? 300 : 60
      // Land on round numbers once the steps get big.
      add(dir > 0 ? by - (value % by) : -(value % by || by))
      timer = setTimeout(run, n > 10 ? 150 : 110)
    }
    timer = setTimeout(run, 380)
  }
  function release() {
    if (!held) return
    held = false
    clearTimeout(timer)
    if (ran) dir = -dir
    else add(60 * dir)
  }
  $effect(() => () => clearTimeout(timer))
  const deg = $derived((value / max) * 360)
</script>

<button
  class={['tk one', { held }]}
  aria-label="{human(value)}. Press to {dir > 0 ? 'add' : 'remove'} a minute, hold to run."
  onpointerdown={(e) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    press()
  }}
  onpointerup={release}
  onpointercancel={release}
  oncontextmenu={(e) => e.preventDefault()}
  onkeydown={(e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault()
      press()
    }
  }}
  onkeyup={release}
>
  <svg viewBox="0 0 200 200" aria-hidden="true">
    <circle cx="100" cy="100" r="78" class="body" />
    <circle cx="100" cy="100" r="92" class="rail" />
    <path d={arc(100, 100, 92, 0, deg)} class="arc" />
    <text x="100" y="92" class="num">{brief(value)}</text>
    <text x="100" y="132" class="dir">{dir > 0 ? '▲ adding' : '▼ taking'}</text>
  </svg>
</button>

<style>
  .one {
    width: 210px;
    padding: 0;
    border: 0;
    background: none;
    font: inherit;
    cursor: pointer;
    touch-action: none;
    border-radius: 50% !important;
  }
  circle,
  path {
    fill: none;
    stroke-width: 11;
    stroke-linecap: round;
  }
  .rail {
    stroke: var(--tk-surface);
  }
  .arc {
    stroke: var(--tk-ink);
  }
  .body {
    fill: var(--tk-accent);
    transform-origin: center;
    transition: scale 0.15s;
  }
  .held .body {
    scale: 0.93;
  }
  text {
    fill: var(--tk-on-accent);
  }
  .num {
    font-size: 40px;
    font-weight: 750;
  }
  .dir {
    font-size: 17px;
  }
</style>
