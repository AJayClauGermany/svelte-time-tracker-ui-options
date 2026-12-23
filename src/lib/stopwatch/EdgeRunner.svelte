<script lang="ts">
  import { cue } from '../core/feedback.svelte'
  import { StopwatchTimer } from '../core/timers.svelte'
  import { hms, human } from '../core/time'

  let { timer = new StopwatchTimer() }: { timer?: StopwatchTimer } = $props()

  // Seconds run round the edge of the screen, leaving all of the middle for the number.
  let holding = $state(false)
  let timerId: ReturnType<typeof setTimeout> | undefined
  let wiped = false
  const d = 'M100 9H147A44 44 0 0 1 191 53V147A44 44 0 0 1 147 191H53A44 44 0 0 1 9 147V53A44 44 0 0 1 53 9Z'
  const minutes = $derived(Math.floor(timer.elapsed / 60))

  function down() {
    wiped = false
    if (!timer.elapsed) return
    holding = true
    timerId = setTimeout(() => {
      wiped = true
      holding = false
      timer.reset()
      cue('major')
    }, 700)
  }
  function up() {
    clearTimeout(timerId)
    holding = false
  }
  $effect(() => () => clearTimeout(timerId))
</script>

<button
  class={['tk edge', { holding }]}
  aria-label="{timer.running ? 'Pause' : 'Start'}. {human(timer.elapsed)}. Hold to clear."
  onpointerdown={down}
  onpointerup={up}
  onpointerleave={up}
  oncontextmenu={(e) => e.preventDefault()}
  onclick={() => !wiped && timer.toggle()}
>
  <svg viewBox="0 0 200 200" aria-hidden="true">
    <rect width="200" height="200" rx="52" fill="#0d0e12" />
    <path {d} class="rail" />
    <path {d} class={['run', { odd: minutes % 2 }]} pathLength="60" stroke-dasharray="{timer.elapsed % 60} 60" />
    <text x="100" y="98" class={{ long: minutes >= 60 }}>{hms(Math.floor(timer.elapsed))}</text>
    <text x="100" y="142" class="s">{holding ? 'hold to clear' : timer.running ? 'tap to pause' : timer.elapsed ? 'tap to resume' : 'tap to start'}</text>
  </svg>
</button>

<style>
  .edge {
    width: 210px;
    padding: 0;
    border: 0;
    background: none;
    font: inherit;
    cursor: pointer;
    touch-action: manipulation;
    border-radius: 54px !important;
    transition: scale 0.7s;
  }
  .holding {
    scale: 0.9;
  }
  path {
    fill: none;
    stroke-width: 11;
  }
  .rail {
    stroke: #2a2c35;
  }
  .run {
    stroke: #ffc700;
  }
  .odd {
    stroke: #fff;
  }
  text {
    fill: #fff;
    font-size: 50px;
    font-weight: 700;
  }
  .long {
    font-size: 38px;
  }
  .s {
    font-size: 15px;
    font-weight: 500;
  }
</style>
