<script lang="ts">
  import { type Art } from '../core/art'
  import Draw from '../core/Draw.svelte'
  import { drag, slider } from '../core/gestures'
  import { cue } from '../core/feedback.svelte'
  import { clamp, human } from '../core/time'

  let {
    value = $bindable(1500), skin,
  }: {
    value?: number
    /** Beads: one of `marks`, an emoji or a picture. Plain beads if left out. */
    skin?: Art
  } = $props()

  // Counted beads are pushed to the left. Each wire is a digit: hours, tens of minutes and minutes.
  const wires = [
    { of: 3600, n: 6, name: 'Hours', label: '1 h' },
    { of: 600, n: 5, name: 'Ten minutes', label: '10' },
    { of: 60, n: 9, name: 'Minutes', label: '1' },
  ]
  const B = 25
  const RIGHT = 306
  const LEFT = 48
  const counts = $derived.by(() => {
    let left = Math.round(value / 60) * 60
    return wires.map((w) => {
      const c = Math.min(w.n, Math.floor(left / w.of))
      left -= c * w.of
      return c
    })
  })
  const X = (w: number, i: number) => (i < counts[w] ? LEFT + i * B + B / 2 : RIGHT - (wires[w].n - i) * B + B / 2)
  let grabbed = 0
  let base = 0

  function set(w: number, c: number) {
    c = clamp(c, 0, wires[w].n)
    if (c === counts[w]) return
    const by = (c - counts[w]) * wires[w].of
    cue(w === 0 ? 'major' : by > 0 ? 'up' : 'down')
    value = Math.round(value / 60) * 60 + by
  }
</script>

<div class="tk abacus">
  <svg viewBox="0 0 320 200" role="group" aria-label="Abacus, {human(value)}">
    <rect x="6" y="6" width="308" height="188" rx="14" class="frame" />
    {#each wires as w, r (w.name)}
      {const y = $derived(42 + r * 58)}
      <g
        {...slider({ label: w.name, value: counts[r], min: 0, max: w.n, text: `${counts[r]}, ${human(value)}`, big: 3, set: (n) => set(r, n) })}
        {@attach drag({
          start: (p) => {
            // Nearest bead. It takes along the ones between it and the end it is going to.
            grabbed = Array.from({ length: w.n }, (_, i) => i).reduce((a, i) => (Math.abs(X(r, i) - p.x) < Math.abs(X(r, a) - p.x) ? i : a), 0)
            base = counts[r]
          },
          move: (p) => {
            if (p.dx < -14) set(r, Math.max(base, grabbed + 1))
            else if (p.dx > 14) set(r, Math.min(base, grabbed))
            else if (Math.abs(p.px) > 3) set(r, base)
          },
          end: (_, moved) => !moved && set(r, grabbed < base ? grabbed : grabbed + 1),
        })}
      >
        <rect x="8" y={y - 27} width="304" height="54" fill="transparent" />
        <line x1="42" x2="308" y1={y} y2={y} class="wire" />
        <text x="25" {y} class="l">{w.label}</text>
        {#each { length: w.n } as _, i}
          <g class="bead" style:transform="translate({X(r, i)}px, {y}px)">
            {#if skin}<Draw art={skin} x={-12.5} y={-12.5} w={25} />{:else}
              <rect x="-11.5" y="-18" width="23" height="36" rx="11.5" class={{ on: i < counts[r] }} />
            {/if}
          </g>
        {/each}
      </g>
    {/each}
  </svg>
  <p><b>{human(value)}</b><span>Push beads left to add</span></p>
</div>

<style>
  .abacus {
    width: 330px;
  }
  .frame {
    fill: var(--tk-surface);
    stroke: var(--tk-ink);
    stroke-width: 8;
  }
  .wire {
    stroke: var(--tk-dim);
    stroke-width: 3;
  }
  .l {
    font-size: 15px;
  }
  .bead {
    transition: transform 0.16s ease-out;
  }
  .bead rect {
    fill: var(--tk-surface);
    stroke: var(--tk-ink);
    stroke-width: 2.5;
    transition: fill 0.16s;
  }
  .bead rect.on {
    fill: var(--tk-accent);
  }
  p {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin: 10px 4px 0;
  }
  b {
    font-size: 26px;
  }
  span {
    font-size: 14px;
    color: var(--tk-dim);
  }
</style>
