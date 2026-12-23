<script lang="ts">
  import { holdRepeat } from '../core/gestures'
  import { cueChange } from '../core/feedback.svelte'
  import { clock, clockParts, mod, pad } from '../core/time'
  import FlipCard from './FlipCard.svelte'

  let { value = $bindable(540), hour12 = true }: { value?: number; hour12?: boolean } = $props()

  const now = $derived(clockParts(value, hour12))
  const cards = $derived([
    { by: 60, name: 'hour', text: hour12 ? String(now.h) : pad(now.h) },
    { by: 1, name: 'minute', text: pad(now.m) },
    ...(hour12 ? [{ by: 720, name: 'half of day', text: now.suffix }] : []),
  ])
  function add(by: number) {
    // A flap turns its own card only: 7:59 goes back to 7:00, as on the real thing.
    const next = Math.abs(by) === 1 ? now.h24 * 60 + mod(now.m + by, 60) : mod(value + by, 1440)
    cueChange(value, next)
    value = next
  }
</script>

<div class="tk flip" role="group" aria-label={clock(value, hour12)}>
  {#each cards as c (c.by)}
    <div class={['col', { small: c.by === 720 }]}>
      <FlipCard text={c.text} />
      <button class="up" aria-label="Next {c.name}" {@attach holdRepeat(() => add(c.by))}></button>
      <button class="down" aria-label="Previous {c.name}" {@attach holdRepeat(() => add(-c.by))}></button>
    </div>
  {/each}
</div>

<style>
  .flip {
    display: flex;
    align-items: flex-end;
    gap: 3cqw;
    font-weight: 700;
    font-stretch: 75%;
    font-size: min(112px, 32cqw);
  }
  .col {
    position: relative;
    width: 1.12em;
  }
  .small {
    font-size: 0.4em;
    width: 1.7em;
  }
  button {
    position: absolute;
    inset-inline: 0;
    height: 50%;
    border-radius: 0.1em;
  }
  .up {
    top: 0;
  }
  .down {
    bottom: 0;
  }
  button::after {
    content: '';
    position: absolute;
    left: 50%;
    width: 10px;
    height: 10px;
    margin-left: -5px;
    border: solid #fff;
    border-width: 2px 0 0 2px;
    opacity: 0.4;
  }
  .up::after {
    top: 8px;
    rotate: 45deg;
  }
  .down::after {
    bottom: 8px;
    rotate: 225deg;
  }
  button:hover::after,
  button:active::after {
    opacity: 1;
  }
  button:active {
    background: rgb(255 255 255 / 0.12);
  }
</style>
