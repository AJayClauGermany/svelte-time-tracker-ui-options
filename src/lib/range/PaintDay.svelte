<script lang="ts">
  import { focusQuietly } from '../core/gestures'
  import { cue } from '../core/feedback.svelte'
  import { clamp, clock, human, pad, span } from '../core/time'

  let {
    start = $bindable(540), end = $bindable(1050), hour12 = true,
  }: { start?: number; end?: number; hour12?: boolean } = $props()

  // Quarter hours as paint: brush on, brush off, as many separate blocks as you like.
  // `start` and `end` are the outer edges of everything painted.
  let cells = $state<boolean[]>([])
  let mine = ''
  $effect.pre(() => {
    if (`${start}-${end}` !== mine) {
      const len = span(start, end)
      cells = Array.from({ length: 96 }, (_, i) => span(start, i * 15) < len)
      mine = `${start}-${end}`
    }
  })
  const blocks = $derived.by(() => {
    const out: [number, number][] = []
    cells.forEach((on, i) => {
      if (!on) return
      if (cells[i - 1]) out[out.length - 1][1] = (i + 1) * 15
      else out.push([i * 15, (i + 1) * 15])
    })
    return out
  })
  const total = $derived(cells.filter(Boolean).length * 15)

  let brush: boolean | null = null
  let last = -1
  let cursor = $state(36)
  let el: HTMLElement

  function dab(i: number) {
    const [a, b] = last < 0 || Math.floor(last / 48) !== Math.floor(i / 48) ? [i, i] : [Math.min(last, i), Math.max(last, i)]
    let hit = false
    // Fill the gap a quick stroke would skip, but only along the same column of time.
    for (let n = b - a > 4 ? i : a; n <= (b - a > 4 ? i : b); n++) {
      if (cells[n] !== brush) {
        cells[n] = brush!
        hit = true
      }
    }
    last = i
    cursor = i
    if (hit) {
      cue(i % 4 === 0 ? 'major' : brush ? 'up' : 'down')
      if (blocks.length) {
        mine = `${blocks[0][0]}-${blocks.at(-1)![1] % 1440}`
        start = blocks[0][0]
        end = blocks.at(-1)![1] % 1440
      }
    }
  }
  function at(e: PointerEvent) {
    const halves = [...el.querySelectorAll<HTMLElement>('.half')]
    const h = halves.findIndex((x) => e.clientY <= x.getBoundingClientRect().bottom)
    const r = halves[h < 0 ? 1 : h].getBoundingClientRect()
    const col = clamp(Math.floor(((e.clientX - r.left) / r.width) * 12), 0, 11)
    const row = clamp(Math.floor(((e.clientY - r.top) / r.height) * 4), 0, 3)
    return (h < 0 ? 1 : h) * 48 + col * 4 + row
  }
  const hour = (h: number) => (hour12 ? h % 12 || 12 : pad(h))
</script>

<div
  class="tk paint"
  bind:this={el}
  role="grid"
  tabindex="0"
  aria-label="Quarter hours. {blocks.map(([a, b]) => `${clock(a, hour12)} to ${clock(b, hour12)}`).join(', ') || 'nothing painted'}. Now at {clock(cursor * 15, hour12)}."
  onkeydown={(e) => {
    const by = { ArrowDown: 1, ArrowUp: -1, ArrowRight: 4, ArrowLeft: -4 }[e.key]
    if (by) {
      cursor = clamp(cursor + by, 0, 95)
      if (e.shiftKey) {
        brush = true
        last = -1
        dab(cursor)
      }
    } else if (e.key === ' ' || e.key === 'Enter') {
      brush = !cells[cursor]
      last = -1
      dab(cursor)
    } else return
    e.preventDefault()
  }}
>
  {#each [0, 1] as half}
    <div class="names" aria-hidden="true">{#each { length: 12 } as _, i}<span>{hour(half * 12 + i)}</span>{/each}</div>
    <div
      class="half"
      role="row"
      tabindex="-1"
      onpointerdown={(e) => {
        if (e.button) return
        e.preventDefault()
        el.setPointerCapture(e.pointerId)
        focusQuietly(el)
        const i = at(e)
        brush = !cells[i]
        last = -1
        dab(i)
      }}
    >
      {#each { length: 48 } as _, j}
        {const i = $derived(half * 48 + j)}
        <i class={{ on: cells[i], cursor: cursor === i }}></i>
      {/each}
    </div>
  {/each}
  <p><b>{human(total * 60)}</b> in {blocks.length} {blocks.length === 1 ? 'block' : 'blocks'}</p>
</div>

<svelte:window
  onpointermove={(e) => {
    if (brush !== null && e.buttons) {
      const i = at(e)
      if (i !== last) dab(i)
    }
  }}
  onpointerup={() => (brush = null)}
  onpointercancel={() => (brush = null)}
/>

<style>
  .paint {
    width: 330px;
    touch-action: none;
  }
  .names {
    display: grid;
    grid-template-columns: repeat(12, 1fr);
    font-size: 13px;
    font-weight: 600;
    text-align: center;
    margin-bottom: 3px;
  }
  .half {
    display: grid;
    grid-auto-flow: column;
    grid-template-rows: repeat(4, 24px);
    grid-template-columns: repeat(12, 1fr);
    gap: 2px;
    margin-bottom: 10px;
    cursor: crosshair;
  }
  i {
    border-radius: 3px;
    background: var(--tk-surface);
    transition: background 0.12s, scale 0.2s;
  }
  i.on {
    background: var(--tk-accent);
    scale: 1.04;
  }
  .paint:focus-visible .cursor {
    outline: 3px solid var(--tk-ink);
  }
  p {
    margin: 0;
    font-size: 16px;
  }
  p b {
    font-size: 22px;
  }
</style>
