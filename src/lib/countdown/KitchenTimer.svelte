<script lang="ts">
  import type { Snippet } from 'svelte'
  import { dress, type Art } from '../core/art'
  import Draw from '../core/Draw.svelte'
  import { angleAt, drag, slider } from '../core/gestures'
  import { cueChange } from '../core/feedback.svelte'
  import { CountdownTimer } from '../core/timers.svelte'
  import { clamp, hms, human, polar, turn } from '../core/time'
  import { dials, plainDial, type DialSkin } from '../skins/dials'

  let {
    timer = new CountdownTimer(), skin = dials.tomato, body,
  }: {
    timer?: CountdownTimer
    /** One of `dials`, an emoji, a picture, or your own body and colours. */
    skin?: Art | DialSkin
    /** Draw the body yourself, in a 300 × 300 SVG, with the timer to hand. Replaces the skin's art. */
    body?: Snippet<[CountdownTimer]>
  } = $props()

  const id = $props.id()
  const s = $derived(dress<DialSkin>(skin, plainDial))
  const at = $derived(s.dial!)

  let raw = 0
  let last = 0
  const left = $derived(Math.min(3600, timer.remaining))
  const deg = $derived(left / 10)

  function set(sec: number) {
    cueChange(timer.remaining, sec, 300)
    timer.set(sec)
  }
</script>

<svg
  class="tk"
  viewBox="0 0 300 300"
  style:--face={s.face}
  style:--ink={s.ink}
  {...slider({ label: 'Wind-up timer', value: Math.round(left), min: 0, max: 3600, text: `${human(Math.ceil(left))}${timer.running ? ', running' : ''}`, step: 60, big: 300, set })}
  onkeyup={(e) => e.key === 'Enter' && timer.toggle()}
  {@attach drag({
    start: (p) => {
      raw = left
      last = angleAt(p, at.x, at.y)
    },
    move: (p) => {
      const a = angleAt(p, at.x, at.y)
      const by = turn(last, a)
      last = a
      raw = clamp(raw + by * 10, 0, 3600)
      const next = Math.round(raw / 60) * 60
      if (next !== timer.remaining && (timer.duration !== next || timer.active)) set(next)
    },
    end: (_, moved) => {
      // Let go and it runs, like the real thing. A tap on a running timer stops it.
      if (moved) timer.start()
      else timer.toggle()
    },
  })}
>
  {#if body}{@render body(timer)}{:else}<Draw art={s.art} w={300} />{/if}
  <!-- The dial is drawn at radius 108 and scaled to the size the skin asks for. -->
  <g transform="translate({at.x} {at.y}) scale({at.r / 108})">
    <circle r="108" class="face" />
    <g transform="rotate({deg})">
      {#if s.faceArt}
        <clipPath {id}><circle r="108" /></clipPath>
        <g clip-path="url(#{id})"><Draw art={s.faceArt} x={-108} y={-108} w={216} cover /></g>
      {/if}
      {#each { length: 60 } as _, m}
        {const a = $derived(polar(0, 0, 104, -m * 6))}
        {const b = $derived(polar(0, 0, m % 5 ? 97 : 90, -m * 6))}
        <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke-width={m % 5 ? 1.5 : 3.5} />
        {#if m % 5 === 0}
          {const t = $derived(polar(0, 0, 77, -m * 6))}
          <text x={t.x} y={t.y} transform="rotate({-m * 6} {t.x} {t.y})" class="n">{m}</text>
        {/if}
      {/each}
      <circle r="56" fill={s.grip} />
      <rect x="-11" y="-54" width="22" height="108" rx="11" fill={s.handle} />
      <rect x="-3" y="-50" width="6" height="24" rx="3" fill={s.grip} />
    </g>
    <path d="M0 -96L-9 -114H9Z" class="mark" />
    <g>
      <rect x="-42" y="88" width="84" height="34" rx="17" class="mark" />
      <text y="106" class="read">{hms(Math.ceil(left))}</text>
    </g>
  </g>
  {#if s.over}<Draw art={s.over} w={300} />{/if}
</svg>

<style>
  svg {
    width: 290px;
  }
  .face {
    fill: var(--face);
  }
  line {
    stroke: var(--ink);
  }
  .mark {
    fill: var(--ink);
  }
  .n {
    fill: var(--ink);
    font-size: 19px;
    font-weight: 700;
  }
  .read {
    fill: var(--face);
    font-size: 20px;
  }
</style>
