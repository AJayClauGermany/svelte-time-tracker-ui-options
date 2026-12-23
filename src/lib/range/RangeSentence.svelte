<script lang="ts">
  import { drag, slider } from '../core/gestures'
  import { cue, cueChange } from '../core/feedback.svelte'
  import { clamp, clock, human, mod, span } from '../core/time'

  let {
    start = $bindable(540), end = $bindable(1050), hour12 = true, step = 5,
  }: { start?: number; end?: number; hour12?: boolean; step?: number } = $props()

  // Start, length and end can't all move. One is pinned, and the sentence shows which.
  let pin = $state<'start' | 'length' | 'end'>('length')
  let active = $state('')
  let base = 0
  const len = $derived(span(start, end))
  const words = $derived([
    { k: 'start', before: 'From', text: clock(start, hour12), v: start },
    { k: 'length', before: 'for', text: human(len * 60), v: len },
    { k: 'end', before: 'until', text: clock(end, hour12), v: end },
  ] as const)

  function change(k: 'start' | 'length' | 'end', v: number) {
    let s = start
    let e = end
    if (k === 'length') {
      v = clamp(v, 0, 1435)
      if (pin === 'end') s = end - v
      else e = start + v
    } else if (k === 'start') {
      s = v
      if (pin === 'length') e = v + len
    } else {
      e = v
      if (pin === 'length') s = v - len
    }
    s = mod(s, 1440)
    e = mod(e, 1440)
    if (s === start && e === end) return
    if (s !== start) cueChange(start, s)
    else cueChange(end, e)
    start = s
    end = e
  }
  const moves = (k: string) => active !== '' && active !== k && k !== pin
</script>

<div class="tk sentence">
  {#each words as w (w.k)}
    <div class="line">
      <span class="lead">{w.before}</span>
      <div
        class={['word', { active: active === w.k, moves: moves(w.k) }]}
        {...slider({ label: w.k, value: w.v, min: 0, max: 1439, text: w.text, step, big: 60, wrap: w.k !== 'length', set: (v) => change(w.k, v) })}
        {@attach drag({
          touch: 'pan-y',
          start: () => {
            base = w.v
            active = w.k
          },
          move: (p) => change(w.k, base + Math.round(p.px / 7) * step),
          end: () => (active = ''),
        })}
      >
        {w.text}
      </div>
      <button
        class={{ on: pin === w.k }}
        aria-pressed={pin === w.k}
        aria-label="Keep {w.k} fixed"
        onclick={() => {
          pin = w.k
          cue('press')
        }}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6l-1 7 4 4H6l4-4z M12 14v7" /></svg>
      </button>
    </div>
  {/each}
  <p>Slide a word. {pin === 'length' ? 'The length' : pin === 'start' ? 'The start' : 'The end'} is pinned.</p>
</div>

<style>
  .sentence {
    width: 310px;
  }
  .line {
    display: flex;
    align-items: center;
    gap: 10px;
    height: 66px;
    font-weight: 650;
  }
  .lead {
    width: 48px;
    font-size: 19px;
  }
  .word {
    flex: 1;
    min-width: 0;
    font-size: min(32px, 9.5cqw);
    font-weight: 750;
    white-space: nowrap;
    cursor: ew-resize !important;
    background: linear-gradient(var(--tk-accent) 0 0) 0 100% / 100% 4px no-repeat;
    padding: 6px 0;
  }
  .word.active {
    color: var(--tk-accent);
  }
  .word.moves {
    background-image: repeating-linear-gradient(90deg, var(--tk-accent) 0 7px, transparent 7px 12px);
  }
  button {
    flex: none;
    width: 44px;
    height: 44px;
    border-radius: 50% !important;
    padding: 10px !important;
  }
  button.on {
    background: var(--tk-ink);
    color: var(--tk-surface);
  }
  button svg {
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  button:not(.on) svg {
    opacity: 0.35;
    rotate: 30deg;
  }
  .on svg path {
    fill: currentColor;
  }
  p {
    margin: 12px 0 0;
    font-size: 14px;
    color: var(--tk-dim);
  }
</style>
