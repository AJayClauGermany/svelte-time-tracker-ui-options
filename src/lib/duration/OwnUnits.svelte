<script lang="ts">
  import Draw from '../core/Draw.svelte'
  import { drag, slider, type DragPoint } from '../core/gestures'
  import { cue, cueChange } from '../core/feedback.svelte'
  import { clamp, human } from '../core/time'
  import { units as presets, type Unit } from '../skins/sets'

  let {
    value = $bindable(1500), units = presets.focus,
  }: {
    value?: number
    /** What your users count in: a name, a length in seconds and a picture. */
    units?: Unit[]
  } = $props()

  const id = $props.id()
  const COLS = 6
  const MOST = 12
  let chosen = $state(0)
  const unit = $derived(units[chosen] ?? units[0])
  const n = $derived(value / unit.s)
  const words = $derived.by(() => {
    const r = Math.round(n * 10) / 10
    const near = Math.abs(r * unit.s - value) < 1 ? '' : 'about '
    return `${near}${r} ${r === 1 ? unit.name : (unit.plural ?? `${unit.name}s`)}`
  })

  function set(count: number) {
    const next = clamp(Math.round(count), 0, MOST) * unit.s
    cueChange(value, next, unit.s * 5)
    value = next
  }
  const at = (p: DragPoint) => clamp(Math.floor(p.y / 52), 0, 1) * COLS + clamp(Math.floor(p.x / 50) + 1, 0, COLS)
</script>

<div class="tk units">
  <svg
    viewBox="0 0 300 104"
    {...slider({ label: unit.plural ?? `${unit.name}s`, value: Math.round(n), min: 0, max: MOST, text: `${words}, ${human(value)}`, step: 1, big: 3, set })}
    {@attach drag({
      start: () => {},
      move: (p) => (p.px || p.py) && set(p.x < 6 && p.y < 52 ? 0 : at(p)),
      // Tapping the last one again takes it off.
      end: (p, moved) => !moved && set(at(p) === Math.round(n) ? at(p) - 1 : at(p)),
    })}
  >
    {#each { length: MOST } as _, i}
      {const x = $derived((i % COLS) * 50 + 4)}
      {const y = $derived(Math.floor(i / COLS) * 52 + 4)}
      {const part = $derived(clamp(n - i, 0, 1))}
      <g class="ghost"><Draw art={unit.art} {x} {y} w={42} /></g>
      {#if part > 0}
        <clipPath id="{id}-{i}"><rect {x} y={y - 4} width={part === 1 ? 46 : 42 * part} height="50" /></clipPath>
        <g clip-path="url(#{id}-{i})"><Draw art={unit.art} {x} {y} w={42} /></g>
      {/if}
    {/each}
  </svg>
  <p><b>{human(value)}</b><span>{words}{n > MOST ? `, more than fits here` : ''}</span></p>
  <div class="pick" role="group" aria-label="Count in">
    {#each units as u, i (u.name)}
      <button
        aria-pressed={u === unit}
        onclick={() => {
          chosen = i
          cue('press')
        }}
      >
        <svg viewBox="0 0 100 100" aria-hidden="true"><Draw art={u.art} w={100} /></svg>
        <span>{u.name}<small>{human(u.s)}</small></span>
      </button>
    {/each}
  </div>
</div>

<style>
  .units {
    width: 320px;
  }
  .ghost {
    opacity: 0.16;
    filter: grayscale(1);
  }
  p {
    margin: 8px 0 14px;
  }
  p b {
    display: block;
    font-size: 28px;
    line-height: 1.2;
  }
  p span {
    font-size: 16px;
    color: var(--tk-dim);
  }
  .pick {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
  }
  .pick button {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 50px;
    padding: 5px 10px;
    border-radius: 12px;
    text-align: left;
    background: var(--tk-surface);
  }
  .pick button[aria-pressed='true'] {
    box-shadow: inset 0 0 0 3px var(--tk-accent);
  }
  .pick svg {
    width: 28px;
    flex: none;
  }
  .pick span {
    font-size: 14px;
    line-height: 1.2;
    font-weight: 600;
  }
  small {
    display: block;
    font-size: 13px;
    font-weight: 500;
    color: var(--tk-dim);
  }
</style>
