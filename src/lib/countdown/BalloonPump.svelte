<script lang="ts">
  import { type Art } from '../core/art'
  import Draw from '../core/Draw.svelte'
  import { drag, holdRepeat, slider } from '../core/gestures'
  import { cue, cueChange } from '../core/feedback.svelte'
  import { CountdownTimer } from '../core/timers.svelte'
  import { clamp, hms, human } from '../core/time'
  import { inflatables } from '../skins/inflatables'
  import Transport from './Transport.svelte'

  let {
    timer = new CountdownTimer(), skin = inflatables.balloon,
  }: {
    timer?: CountdownTimer
    /** One of `inflatables`, an emoji or a picture. It is blown up from its bottom edge. */
    skin?: Art
  } = $props()

  // Only the down stroke moves air: a full one is five minutes, and each minute clicks.
  const STROKE = 60
  let depth = $state(0)
  let from = 0
  let air = 0
  const size = $derived(0.24 + 0.76 * Math.sqrt(Math.min(1, timer.remaining / timer.max)))

  function set(sec: number) {
    sec = clamp(sec, 0, timer.max)
    if (sec === timer.duration && !timer.active) return
    cueChange(timer.remaining, sec, 300)
    timer.set(sec)
  }
  const whole = () => Math.round(timer.remaining / 60) * 60
</script>

<div class="tk pump">
  <svg
    viewBox="0 0 320 250"
    {...slider({ label: 'Pump, five minutes a stroke', value: Math.round(timer.remaining), min: 0, max: timer.max, text: `${human(Math.ceil(timer.remaining))}${timer.running ? ' left' : ''}`, step: 60, big: 300, set })}
    onkeyup={(e) => e.key === 'Enter' && timer.toggle()}
    {@attach drag({
      start: () => {
        from = depth
        air = 0
      },
      move: (p) => {
        const next = clamp(from + p.dy, 0, STROKE)
        // Lifting past the top or pressing past the bottom starts the next stroke right there.
        if (next !== from + p.dy) from = next - p.dy
        if (next > depth) {
          air += ((next - depth) / STROKE) * 5
          if (air >= 1) {
            if (timer.remaining >= timer.max) cue('limit')
            set(whole() + Math.floor(air) * 60)
            air %= 1
          }
        }
        depth = next
      },
      end: (p, moved) => {
        if (!moved && p.x < 200) timer.toggle()
        else if (!moved) set(whole() + 60)
        depth = 0
      },
    })}
  >
    <path d="M100 236C100 252 180 250 214 240H262" class="hose" />
    <!-- Grows up from its neck, so the hose never moves. -->
    <g transform="translate(100 238) scale({size})" class={{ soft: !timer.running }}>
      {#if timer.done}
        <path d="M0 -60L-34 -96M0 -60L34 -96M0 -60V-118M-20 -50L-66 -58M20 -50L66 -58" class="pop" />
      {:else}
        <g class={{ sway: timer.running }}><Draw art={skin} x={-96} y={-230} w={192} h={230} /></g>
      {/if}
    </g>
    <!-- The pump -->
    <g transform="translate(0 {depth})" class={{ back: depth === 0 }}>
      <rect x="256" y="58" width="12" height="110" fill="var(--tk-dim)" />
      <rect x="218" y="44" width="88" height="22" rx="11" class="handle" />
    </g>
    <rect x="238" y="132" width="48" height="104" rx="8" fill="var(--tk-accent)" />
    <rect x="232" y="126" width="60" height="14" rx="7" fill="var(--tk-ink)" />
    <rect x="222" y="232" width="80" height="12" rx="6" fill="var(--tk-ink)" />
    {#if !timer.running}<path d="M262 78V112M250 101L262 113 274 101" class="hint" />{/if}
  </svg>
  <div class="row">
    <output>{timer.done ? 'Pop!' : hms(Math.ceil(timer.remaining))}</output>
    {#if !timer.active && timer.duration}<button class="let" aria-label="Let out a minute" {@attach holdRepeat(() => set(whole() - 60))}>Let air out</button>{/if}
    <Transport {timer} startLabel="Let go" />
  </div>
</div>

<style>
  .pump {
    width: 320px;
  }
  .hose {
    fill: none;
    stroke: var(--tk-ink);
    stroke-width: 7;
    stroke-linecap: round;
  }
  .soft {
    transition: transform 0.25s cubic-bezier(0.3, 1.9, 0.5, 1);
  }
  .sway {
    animation: sway 2.4s ease-in-out infinite alternate;
  }
  .pop {
    stroke: var(--tk-accent);
    stroke-width: 12;
    stroke-linecap: round;
  }
  .handle {
    fill: var(--tk-ink);
  }
  .back {
    transition: transform 0.18s;
  }
  .hint {
    fill: none;
    stroke: var(--tk-surface);
    stroke-width: 4;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 10px;
  }
  output {
    flex: 1;
    font-size: 28px;
    line-height: 1.1;
    font-weight: 750;
  }
  .row :global(.transport button) {
    white-space: nowrap;
  }
  .let {
    min-height: 42px;
    padding: 0 11px !important;
    border-radius: 21px;
    font-size: 15px !important;
    white-space: nowrap;
    font-weight: 600;
    background: var(--tk-soft) !important;
  }
  @keyframes sway {
    from {
      transform: rotate(-3deg);
    }
    to {
      transform: rotate(3deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .sway {
      animation: none;
    }
  }
</style>
