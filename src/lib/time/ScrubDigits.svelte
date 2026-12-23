<script lang="ts">
  import { drag, slider } from '../core/gestures'
  import { cueChange } from '../core/feedback.svelte'
  import { clock, clockParts, mod } from '../core/time'

  let { value = $bindable(540), hour12 = true }: { value?: number; hour12?: boolean } = $props()

  const STEP = 34
  let active = $state(-1)
  let slide = $state(0)
  let base = 0

  // Each part of the numeral is its own handle, worth a different number of minutes.
  const parts = $derived([
    { by: 60, name: 'Hour', show: (v: number) => String(clockParts(v, hour12).h) },
    { by: 10, name: 'Tens of minutes', show: (v: number) => String(Math.floor(clockParts(v).m / 10)) },
    { by: 1, name: 'Minutes', show: (v: number) => String(clockParts(v).m % 10) },
    ...(hour12 ? [{ by: 720, name: 'AM or PM', show: (v: number) => clockParts(v).suffix }] : []),
  ])

  function set(next: number) {
    next = mod(next, 1440)
    cueChange(value, next)
    value = next
  }
</script>

<div class="tk digits" role="group" aria-label={clock(value, hour12)}>
  {#each parts as part, i (part.by)}
    {#if i === 1}<span class="colon">:</span>{/if}
    <div
      class={['digit', { word: part.by === 720, wide: part.by === 60, active: active === i }]}
      style:--slide="{active === i ? slide : 0}px"
      {...slider({ label: part.name, value, min: 0, max: 1439, text: clock(value, hour12), step: part.by, big: part.by, wrap: true, set })}
      {@attach drag({
        start: () => {
          active = i
          base = value
          slide = 0
        },
        move: (p) => {
          const n = Math.round(-p.dy / STEP)
          slide = p.dy + n * STEP
          set(base + n * part.by)
        },
        end: () => {
          active = -1
          slide = 0
        },
      })}
    >
      <span class="ghost up" aria-hidden="true">{part.show(value + part.by)}</span>
      <span class="main">{part.show(value)}</span>
      <span class="ghost down" aria-hidden="true">{part.show(value - part.by + 1440)}</span>
    </div>
  {/each}
</div>

<style>
  .digits {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    font-weight: 700;
    font-size: min(96px, 27cqw);
    line-height: 1;
    font-stretch: 80%;
  }
  .digit {
    position: relative;
    padding: 0.55em 0.02em;
    text-align: center;
    border-radius: 14px;
    min-width: 0.62em;
    transition: background 0.2s;
  }
  .wide {
    min-width: 1.2em;
    text-align: right;
  }
  .word {
    font-size: 0.4em;
    padding-block: 1.6em;
    min-width: 2.2em;
  }
  .digit.active,
  .digit:hover {
    background: var(--tk-soft);
  }
  .active .main {
    color: var(--tk-accent);
  }
  span {
    display: block;
    transform: translateY(var(--slide));
  }
  .digit:not(.active) span {
    transition: transform 0.18s ease-out;
  }
  .ghost {
    position: absolute;
    inset-inline: 0;
    font-size: 0.42em;
    opacity: 0.35;
  }
  .word .ghost {
    font-size: 0.8em;
  }
  .ghost.up {
    top: 0.35em;
  }
  .ghost.down {
    bottom: 0.35em;
  }
  .active .ghost {
    opacity: 0.8;
  }
  .colon {
    transform: translateY(-0.06em);
  }
</style>
