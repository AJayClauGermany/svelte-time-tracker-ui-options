<script lang="ts">
  import { type Art } from '../core/art'
  import Draw from '../core/Draw.svelte'
  import { angleAt, drag, slider } from '../core/gestures'
  import { cue, cueChange } from '../core/feedback.svelte'
  import { StopwatchTimer } from '../core/timers.svelte'
  import { clamp, hms, human, turn } from '../core/time'
  import { rounds } from '../skins/scenes'

  let {
    timer = new StopwatchTimer(), skin = rounds.orange,
  }: {
    timer?: StopwatchTimer
    /** The record's label: a cover picture, an emoji or a drawing. Cropped to a circle. */
    skin?: Art
  } = $props()

  // One turn of the record is a minute; the arm crosses it in an hour.
  const id = $props.id()
  const C = { x: 132, y: 140 }
  const P = { x: 286, y: 44 }
  const D = Math.hypot(P.x - C.x, P.y - C.y)
  const ARM = 168
  const toC = (Math.atan2(C.y - P.y, C.x - P.x) * 180) / Math.PI
  const OUT = 112
  const IN = 52
  /** Arm angle that puts the needle at a radius, and back. */
  const angle = (r: number) => toC - (Math.acos((D * D + ARM * ARM - r * r) / (2 * D * ARM)) * 180) / Math.PI
  const radius = (deg: number) => Math.sqrt(D * D + ARM * ARM - 2 * D * ARM * Math.cos(((toC - deg) * Math.PI) / 180))

  const side = $derived(Math.floor(timer.elapsed / 3600))
  const r = (sec: number) => OUT - ((sec % 3600) / 3600) * (OUT - IN)
  const arm = $derived(angle(r(timer.elapsed)))
  let last = 0
  let mode: 'arm' | 'disc' = 'disc'
  let grab = 0

  const armAt = (p: { x: number; y: number }) => (Math.atan2(p.y - P.y, p.x - P.x) * 180) / Math.PI
  function to(sec: number) {
    cueChange(Math.floor(timer.elapsed / 5), Math.floor(sec / 5), 12)
    timer.adjust(sec)
  }
</script>

<svg
  class="tk"
  viewBox="0 0 320 290"
  {...slider({ label: `Record, ${timer.running ? 'playing' : 'stopped'}. Enter to ${timer.running ? 'stop' : 'play'}`, value: Math.round(timer.elapsed), min: 0, max: Math.max(3600, Math.round(timer.elapsed) + 60), text: human(timer.elapsed), step: 5, big: 60, set: to })}
  onkeyup={(e) => e.key === 'Enter' && timer.toggle()}
  {@attach drag({
    start: (p) => {
      const off = Math.abs(turn(arm, armAt(p)))
      const reach = Math.hypot(p.x - P.x, p.y - P.y)
      mode = off < 8 && reach < ARM + 24 ? 'arm' : 'disc'
      grab = arm - armAt(p)
      last = angleAt(p, C.x, C.y)
    },
    move: (p) => {
      if (mode === 'arm') {
        const at = clamp(radius(armAt(p) + grab), IN + 0.1, OUT)
        to(side * 3600 + Math.round((((OUT - at) / (OUT - IN)) * 3600) / 60) * 60)
      } else {
        const a = angleAt(p, C.x, C.y)
        const by = turn(last, a)
        last = a
        if (p.px || p.py) to(timer.elapsed + by / 6)
      }
    },
    end: (p, moved) => {
      if (moved) cue('press')
      else if (p.x > 226 && p.y > 236) timer.reset()
      else timer.toggle()
    },
  })}
>
  <rect x="4" y="4" width="312" height="282" rx="20" fill="var(--tk-surface)" />
  <circle cx={C.x} cy={C.y} r="120" fill="var(--tk-line)" />
  <circle cx={C.x} cy={C.y} r="117" fill="#17181c" />
  {#each [110, 104, 98, 91, 85, 78, 71, 64, 57] as g}<circle cx={C.x} cy={C.y} r={g} class="groove" />{/each}
  <!-- Played so far, and a bright groove for each lap -->
  {const played = $derived(r(timer.elapsed))}
  <circle cx={C.x} cy={C.y} r={(OUT + played) / 2} class="played" stroke-width={Math.max(0, OUT - played)} />
  {#each timer.laps as l}<circle cx={C.x} cy={C.y} r={r(l)} class="lap" />{/each}
  <g transform="rotate({timer.elapsed * 6} {C.x} {C.y})">
    <path d="M{C.x} {C.y - 114}A114 114 0 0 1 {C.x + 57} {C.y - 98.7}L{C.x} {C.y}Z" fill="#fff" opacity="0.09" />
    <path d="M{C.x} {C.y + 114}A114 114 0 0 1 {C.x - 57} {C.y + 98.7}L{C.x} {C.y}Z" fill="#fff" opacity="0.09" />
    <clipPath {id}><circle cx={C.x} cy={C.y} r="45" /></clipPath>
    <circle cx={C.x} cy={C.y} r="45" fill="var(--tk-accent)" />
    <g clip-path="url(#{id})"><Draw art={skin} x={C.x - 45} y={C.y - 45} w={90} cover /></g>
    <circle cx={C.x} cy={C.y - 107} r="4" fill="#fff" />
  </g>
  <circle cx={C.x} cy={C.y} r="5" fill="var(--tk-surface)" stroke="#17181c" stroke-width="2" />
  <!-- Arm -->
  <circle cx={P.x} cy={P.y} r="20" fill="var(--tk-ink)" />
  <g transform="translate({P.x} {P.y}) rotate({arm}) translate(0 {timer.running ? 0 : -1})">
    <line x1="-14" x2={ARM - 16} class="arm" />
    <rect x={ARM - 24} y="-9" width="30" height="18" rx="4" fill="var(--tk-accent)" stroke="var(--tk-ink)" stroke-width="3" />
  </g>
  <circle cx={P.x} cy={P.y} r="7" fill="var(--tk-surface)" />
  <text x="306" y="222" class="big">{hms(Math.floor(timer.elapsed))}</text>
  {#if timer.elapsed}<g>
    <rect x="236" y="244" width="70" height="32" rx="16" fill="var(--tk-soft)" />
    <text x="271" y="261" class="s">Clear</text>
  </g>{/if}
</svg>

<style>
  svg {
    width: 330px;
  }
  .groove,
  .played,
  .lap {
    fill: none;
  }
  .groove {
    stroke: #33353d;
  }
  .played {
    stroke: var(--tk-accent);
    opacity: 0.28;
  }
  .lap {
    stroke: var(--tk-accent);
    stroke-width: 2;
  }
  .arm {
    stroke: var(--tk-ink);
    stroke-width: 7;
    stroke-linecap: round;
  }
  .big {
    text-anchor: end;
    font-size: 25px;
    font-weight: 750;
    paint-order: stroke;
    stroke: var(--tk-surface);
    stroke-width: 7px;
    stroke-linejoin: round;
  }
  .s {
    font-size: 15px;
  }
</style>
