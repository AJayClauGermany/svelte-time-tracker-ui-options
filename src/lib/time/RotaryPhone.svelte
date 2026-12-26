<script lang="ts">
  import { type Art } from '../core/art'
  import Draw from '../core/Draw.svelte'
  import { angleAt, drag } from '../core/gestures'
  import { cue } from '../core/feedback.svelte'
  import { clamp, clock, clockParts, pad, polar, turn } from '../core/time'

  let {
    value = $bindable(540), hour12 = true, skin,
  }: {
    value?: number
    hour12?: boolean
    /** The card in the middle of the dial: a picture, an emoji or a drawing. */
    skin?: Art
  } = $props()

  // Dial the digits of a time. The wheel turns with the finger to the stop, then runs back.
  const id = $props.id()
  const C = 140
  const R = 96
  const STOP = 128
  /** Where a digit's hole rests: 1 nearest the stop, 0 furthest, as on a real one. */
  const home = (n: number) => 75 - ((n || 10) - 1) * 29
  const reach = (n: number) => STOP - home(n)

  let spin = $state(0)
  let digit = $state<number | null>(null)
  let typed = $state('')
  let back = $state(false)
  let raw = 0
  let last = 0
  let ticks = 0
  let idle: ReturnType<typeof setTimeout> | undefined
  $effect(() => () => clearTimeout(idle))

  const parts = $derived(clockParts(value, hour12))
  const shown = $derived(typed ? typed.padStart(4, '–') : `${hour12 ? parts.h : pad(parts.h)}${pad(parts.m)}`)

  function read(s: string) {
    if (s.length < 3) return null
    const h = Number(s.slice(0, -2))
    const m = Number(s.slice(-2))
    if (m > 59 || h > 23) return null
    if (!hour12 || h > 12 || h === 0) return h * 60 + m
    return ((h % 12) + (parts.pm ? 12 : 0)) * 60 + m
  }
  function enter(n: number) {
    // Start over once four digits are in, or when a fifth would not make a time.
    typed = typed.length >= 4 ? `${n}` : typed + n
    const t = read(typed)
    if (t !== null) {
      value = t
      cue('major')
    } else if (typed.length === 4) cue('limit')
    else cue('press')
    clearTimeout(idle)
    idle = setTimeout(() => (typed = ''), typed.length === 4 ? 700 : 3500)
  }
  function release(n: number, full: boolean) {
    back = true
    spin = 0
    digit = null
    if (full) enter(n)
  }
  /** A tap dials by itself. */
  function auto(n: number) {
    back = true
    spin = reach(n)
    setTimeout(() => release(n, true), 190)
  }
  function flip() {
    value = (value + 720) % 1440
    cue('major')
  }
</script>

<!-- The digits are typed on a keyboard, so the group itself takes focus. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
<div
  class="tk phone"
  role="group"
  aria-label="Dial a time. Now {clock(value, hour12)}"
  tabindex="0"
  onkeydown={(e) => {
    if (/^\d$/.test(e.key)) auto(Number(e.key))
    else if (hour12 && /^[ap]$/i.test(e.key) && (e.key.toLowerCase() === 'p') !== parts.pm) flip()
    else return
    e.preventDefault()
  }}
>
  <div class="read">
    <output>{shown.slice(0, -2)}:{shown.slice(-2)}</output>
    {#if hour12}<button onclick={flip} aria-label="Switch to {parts.pm ? 'AM' : 'PM'}">{parts.suffix}</button>{/if}
  </div>
  <svg
    viewBox="0 0 280 280"
    aria-hidden="true"
    {@attach drag({
      start: (p) => {
        const r = Math.hypot(p.x - C, p.y - C)
        if (r < 68 || r > 128) return false
        const a = angleAt(p, C, C)
        const n = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].find((d) => Math.abs(turn(home(d), a)) < 14)
        if (n === undefined) return false
        digit = n
        back = false
        raw = 0
        ticks = 0
        last = a
      },
      move: (p) => {
        if (digit === null) return
        const a = angleAt(p, C, C)
        raw += turn(last, a)
        last = a
        spin = clamp(raw, 0, reach(digit))
        const t = Math.floor(spin / 14.5)
        if (t !== ticks) cue(t > ticks ? 'up' : 'down')
        ticks = t
      },
      end: (_, moved) => {
        if (digit === null) return
        const n = digit
        if (!moved) auto(n)
        else release(n, spin > reach(n) - 12)
      },
    })}
  >
    <circle cx={C} cy={C} r="134" fill="var(--tk-surface)" />
    {#each [1, 2, 3, 4, 5, 6, 7, 8, 9, 0] as n}
      {const p = $derived(polar(C, C, R, home(n)))}
      <text x={p.x} y={p.y} class={['n', { on: digit === n }]}>{n}</text>
    {/each}
    <!-- The wheel is one shape with ten holes in it, so the numbers show through. -->
    <g class={{ back }} style:transform="rotate({spin}deg)" style:transform-origin="{C}px {C}px">
      <path
        fill-rule="evenodd"
        class="wheel"
        d="M{C - 126} {C}a126 126 0 1 0 252 0a126 126 0 1 0 -252 0Z{[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => {
          const p = polar(C, C, R, home(n))
          return `M${p.x - 20} ${p.y}a20 20 0 1 0 40 0a20 20 0 1 0 -40 0Z`
        }).join('')}"
      />
    </g>
    <clipPath {id}><circle cx={C} cy={C} r="54" /></clipPath>
    <circle cx={C} cy={C} r="54" fill="var(--tk-surface)" />
    {#if skin}<g clip-path="url(#{id})"><Draw art={skin} x={C - 54} y={C - 54} w={108} cover /></g>
    {:else}
      <text x={C} y={C - 10} class="hint">Dial it</text>
      <text x={C} y={C + 12} class="hint">7 4 0</text>
    {/if}
    {const s = $derived(polar(C, C, 134, STOP + 13))}
    {const q = $derived(polar(C, C, 88, STOP + 15))}
    <line x1={s.x} y1={s.y} x2={q.x} y2={q.y} class="stop" />
  </svg>
</div>

<style>
  .phone {
    width: 270px;
  }
  .read {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 10px;
    margin-bottom: 8px;
  }
  output {
    font-size: 40px;
    line-height: 1.1;
    font-weight: 750;
  }
  button {
    min-width: 56px;
    min-height: 44px;
    border-radius: 22px;
    font-weight: 700 !important;
    background: var(--tk-surface) !important;
  }
  .n {
    font-size: 25px;
    font-weight: 700;
  }
  .wheel {
    fill: var(--tk-accent);
  }
  .back {
    transition: transform 0.32s linear;
  }
  .hint {
    font-size: 17px;
  }
  .stop {
    stroke: var(--tk-ink);
    stroke-width: 9;
    stroke-linecap: round;
  }
</style>
