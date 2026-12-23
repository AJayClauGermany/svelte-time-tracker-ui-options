<script lang="ts">
  import { drag, slider } from '../core/gestures'
  import { cueChange } from '../core/feedback.svelte'
  import { clamp, clock, human, mod, span } from '../core/time'

  let {
    start = $bindable(540), end = $bindable(1050), hour12 = true, step = 15,
  }: { start?: number; end?: number; hour12?: boolean; step?: number } = $props()

  // A calendar day: drag on empty space to draw a block, drag the block to move it, drag an edge to resize.
  const H = 310
  const y = (m: number) => (m / 1440) * H
  const snap = (n: number) => Math.round(n / step) * step
  const len = $derived(span(start, end))
  let held = $state('')
  let s0 = 0
  let e0 = 0

  function set(s: number, e: number) {
    s = mod(snap(s), 1440)
    e = mod(snap(e), 1440)
    if (s === start && e === end) return
    if (s !== start) cueChange(start, s)
    else cueChange(end, e)
    start = s
    end = e
  }
  const pieces = $derived(start + len > 1440 ? [[start, 1440], [0, start + len - 1440]] : [[start, start + len]])
  const by = (py: number) => (py / H) * 1440
</script>

<div class="tk day" style:height="{H}px">
  {#each { length: 9 } as _, i}
    <span class="hour" style:top="{y(i * 180)}px">{i === 8 ? '' : clock(i * 180, hour12).replace(':00', '')}</span>
  {/each}
  <div
    class="col"
    {@attach drag({
      start: (p) => {
        s0 = clamp(snap((p.y / H) * 1440), 0, 1440 - step)
        held = 'new'
      },
      move: (p) => {
        const e = clamp(s0 + by(p.py), 0, 1440)
        if (Math.abs(by(p.py)) >= step) set(Math.min(s0, e), Math.min(1439, Math.max(s0, e)))
      },
      end: () => (held = ''),
    })}
  >
    {#each { length: 24 } as _, h}<i style:top="{y(h * 60)}px" class={{ strong: h % 3 === 0 }}></i>{/each}
    {#each pieces as [a, b], i}
      <div
        class={['block', { held: held === 'move' }]}
        style:top="{y(a)}px"
        style:height="{Math.max(3, y(b - a))}px"
        {...i === 0 ? slider({ label: 'Move block', value: start, min: 0, max: 1439, text: `${clock(start, hour12)} to ${clock(end, hour12)}`, step, big: 60, wrap: true, set: (v) => set(v, v + len) }) : {}}
        {@attach drag({
          start: () => {
            s0 = start
            held = 'move'
          },
          move: (p) => {
            const s = snap(s0 + by(p.py))
            set(s, s + len)
          },
          end: () => (held = ''),
        })}
      >
        {#if i === 0}
          <b>{human(len * 60)}</b>
          {#if y(b - a) > 48}<small>{clock(start, hour12)} – {clock(end, hour12)}</small>{/if}
        {/if}
      </div>
    {/each}
    {#each [{ at: start, name: 'Start', k: 'start' }, { at: end, name: 'End', k: 'end' }] as g (g.k)}
      <div
        class={[`edge ${g.k}`, { held: held === g.k }]}
        style:top="{y(g.at)}px"
        {...slider({ label: g.name, value: g.at, min: 0, max: 1439, text: clock(g.at, hour12), step, big: 60, wrap: true, set: (v) => (g.k === 'start' ? set(v, end) : set(start, v)) })}
        {@attach drag({
          start: () => {
            held = g.k
            s0 = start
            e0 = end || 1440
          },
          move: (p) => {
            if (g.k === 'start') set(clamp(s0 + by(p.py), 0, 1440 - step), end)
            else set(start, clamp(e0 + by(p.py), step, 1440))
          },
          end: () => (held = ''),
        })}
      ><em>{clock(g.at, hour12)}</em></div>
    {/each}
  </div>
</div>

<style>
  .day {
    position: relative;
    width: 300px;
    padding-left: 62px;
  }
  .hour {
    position: absolute;
    left: 0;
    width: 52px;
    text-align: right;
    transform: translateY(-50%);
    font-size: 13px;
    color: var(--tk-dim);
  }
  .col {
    position: relative;
    height: 100%;
    border-radius: 8px;
    background: var(--tk-surface);
    cursor: crosshair;
  }
  i {
    position: absolute;
    inset-inline: 0;
    height: 1px;
    background: var(--tk-line);
    opacity: 0.45;
  }
  i.strong {
    opacity: 1;
  }
  .block {
    position: absolute;
    inset-inline: 6px;
    display: grid;
    align-content: center;
    justify-items: center;
    border-radius: 6px;
    overflow: hidden;
    background: var(--tk-accent);
    color: var(--tk-on-accent);
    transition: box-shadow 0.15s;
  }
  .block.held {
    box-shadow: 0 6px 18px rgb(0 0 0 / 0.35);
  }
  b {
    font-size: 20px;
  }
  small {
    font-size: 14px;
  }
  .edge {
    position: absolute;
    inset-inline: 0;
    height: 28px;
    margin-top: -14px;
    cursor: ns-resize !important;
  }
  .edge::before {
    content: '';
    position: absolute;
    left: 50%;
    top: 10px;
    width: 44px;
    height: 8px;
    margin-left: -22px;
    border-radius: 4px;
    background: var(--tk-ink);
    border: 2px solid var(--tk-surface);
  }
  em {
    position: absolute;
    right: 0;
    top: 50%;
    translate: 0 -50%;
    padding: 3px 8px;
    border-radius: 10px;
    background: var(--tk-ink);
    color: var(--tk-surface);
    font-style: normal;
    font-size: 14px;
    font-weight: 650;
    opacity: 0;
    transition: opacity 0.15s;
  }
  .edge.held em,
  .edge:focus-visible em {
    opacity: 1;
  }
</style>
