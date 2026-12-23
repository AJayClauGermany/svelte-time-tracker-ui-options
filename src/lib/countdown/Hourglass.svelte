<script lang="ts">
  import { drag, slider } from '../core/gestures'
  import { cue, cueChange } from '../core/feedback.svelte'
  import { CountdownTimer } from '../core/timers.svelte'
  import { clamp, hms, human } from '../core/time'
  import Transport from './Transport.svelte'

  let { timer = new CountdownTimer() }: { timer?: CountdownTimer } = $props()

  const id = $props.id()
  const H = 92 // height of one bulb's sand space
  let turning = $state(false)

  const upper = 'M52 20H148C148 74 112 92 104 114H96C88 92 52 74 52 20Z'
  const lower = 'M52 208H148C148 154 112 136 104 114H96C88 136 52 154 52 208Z'
  // A bulb is wide at its flat end, so the sand's height is not proportional to its amount.
  const level = (k: number) => H * (1 - (1 - clamp(k, 0, 1)) ** 0.62)
  const amount = (h: number) => 1 - (1 - clamp(h / H, 0, 0.999)) ** (1 / 0.62)

  const full = $derived(Math.min(1, timer.duration / timer.max))
  const live = $derived(timer.active)
  const top = $derived(live ? full * (timer.remaining / (timer.duration || 1)) : 0)
  const bottom = $derived(live ? full - top : full)
  // Upper sand lies against the neck: its surface sinks as it drains.
  const topY = $derived(114 - 94 * clamp(top, 0, 1) ** 0.5)
  const lowY = $derived(208 - level(bottom))

  function set(sec: number) {
    if (sec === timer.duration && !timer.active) return
    cueChange(timer.duration, sec, 300)
    timer.set(sec)
  }
  function flip() {
    if (timer.active && !timer.done) return timer.start()
    timer.reset()
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return timer.start()
    cue('press')
    turning = true
  }
</script>

<div class="tk glass">
  <svg
    viewBox="0 0 200 232"
    {...slider({ label: 'Sand', value: timer.duration, min: 0, max: timer.max, text: timer.active ? `${human(Math.ceil(timer.remaining))} left` : human(timer.duration), step: 60, big: 300, set })}
    {@attach drag({
      move: (p) => {
        // Drag the sand's surface up or down inside the lower bulb.
        if (!turning) set(Math.round((amount(208 - p.y) * timer.max) / 60) * 60)
      },
    })}
  >
    <defs>
      <clipPath id="{id}-u"><path d={upper} /></clipPath>
      <clipPath id="{id}-l"><path d={lower} /></clipPath>
    </defs>
    <g
      class={{ turning }}
      onanimationend={() => {
        turning = false
        timer.start()
      }}
    >
      <path d={upper} class="pane" />
      <path d={lower} class="pane" />
      <rect x="40" y={topY} width="120" height="100" class="sand" clip-path="url(#{id}-u)" />
      <g clip-path="url(#{id}-l)">
        <path d="M40 {lowY + (live ? 7 : 0)}Q100 {lowY - (live ? 12 : 0)} 160 {lowY + (live ? 7 : 0)}V232H40Z" class="sand" />
      </g>
      {#if timer.running && timer.remaining > 0}<line x1="100" y1="112" x2="100" y2={lowY} class="stream" />{/if}
      <rect x="40" y="8" width="120" height="13" rx="6.5" class="cap" />
      <rect x="40" y="207" width="120" height="13" rx="6.5" class="cap" />
      <rect x="44" y="18" width="6" height="192" class="cap" />
      <rect x="150" y="18" width="6" height="192" class="cap" />
    </g>
  </svg>
  <div class="side">
    <output>{hms(Math.ceil(timer.active ? timer.remaining : timer.duration))}</output>
    <Transport {timer} startLabel="Turn over" onstart={flip} />
    {#if !timer.active}<p>Drag the sand up for more time.</p>{/if}
  </div>
</div>

<style>
  .glass {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 330px;
  }
  svg {
    width: 56% !important;
    flex: none;
  }
  .side {
    flex: 1;
    min-width: 0;
    text-align: center;
  }
  output {
    display: block;
    font-size: min(36px, 11cqw);
    font-weight: 700;
    margin-bottom: 8px;
  }
  .side :global(.transport) {
    flex-wrap: wrap;
  }
  p {
    font-size: 14px;
    color: var(--tk-dim);
  }
  .pane {
    fill: color-mix(in oklab, var(--tk-surface) 80%, transparent);
    stroke: var(--tk-line);
    stroke-width: 2;
  }
  .sand {
    fill: var(--tk-accent);
  }
  .stream {
    stroke: var(--tk-accent);
    stroke-width: 3;
    stroke-dasharray: 5 2;
    animation: pour 0.25s linear infinite;
  }
  .cap {
    fill: var(--tk-ink);
  }
  .turning {
    transform-origin: 100px 114px;
    animation: turn 0.65s cubic-bezier(0.5, 0, 0.3, 1.2) forwards;
  }
  @keyframes turn {
    to {
      transform: rotate(180deg);
    }
  }
  @keyframes pour {
    to {
      stroke-dashoffset: -7;
    }
  }
</style>
