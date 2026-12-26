<script lang="ts">
  import { type Art } from '../core/art'
  import Draw from '../core/Draw.svelte'
  import { drag, slider, type DragPoint } from '../core/gestures'
  import { cueChange } from '../core/feedback.svelte'
  import { CountdownTimer } from '../core/timers.svelte'
  import { clamp, hms, human } from '../core/time'
  import { marks } from '../skins/marks'

  let {
    timer = new CountdownTimer(), skin = marks.cookie, each = 300, columns = 4,
  }: {
    timer?: CountdownTimer
    /** One of `marks`, an emoji, a picture or a drawing. */
    skin?: Art
    /** Seconds one of them lasts. */
    each?: number
    columns?: number
  } = $props()

  // A plate of things, eaten one at a time. Five bites each.
  const id = $props.id()
  const count = $derived(Math.ceil(timer.max / each))
  const rows = $derived(Math.ceil(count / columns))
  const cell = $derived(300 / columns)
  const left = $derived(timer.remaining / each)
  const bites = [[96, 24, 24], [98, 58, 25], [84, 92, 26], [62, 14, 25], [56, 62, 27]]

  function set(sec: number) {
    if (sec === timer.duration && !timer.active) return
    cueChange(timer.remaining, sec, each)
    timer.set(sec)
  }
  /** Whole ones across the plate, and part of one inside it. */
  function pick(p: DragPoint) {
    const row = clamp(Math.floor(p.y / cell), 0, rows - 1)
    const col = clamp(p.x / cell, 0, columns)
    const n = row * columns + col
    const sec = Math.round((n * each) / 60) * 60
    // Close to the far side of one counts as all of it.
    const whole = Math.ceil(n) * each
    set(clamp(whole - sec <= each * 0.3 ? whole : sec, 0, timer.max))
  }
</script>

<div class="tk plate">
  <svg
    viewBox="0 0 300 {rows * cell}"
    {...slider({ label: `Treats, ${human(each)} each`, value: Math.round(timer.remaining), min: 0, max: timer.max, text: `${human(Math.ceil(timer.remaining))}, ${Math.ceil(left)} left`, step: 60, big: each, set })}
    onkeyup={(e) => e.key === 'Enter' && timer.toggle()}
    {@attach drag({
      start: () => {},
      move: pick,
      end: (p, moved) => {
        if (moved) return
        // A tap takes that one and all before it.
        const n = clamp(Math.floor(p.y / cell), 0, rows - 1) * columns + clamp(Math.floor(p.x / cell), 0, columns - 1) + 1
        set(Math.min(n * each, timer.max))
      },
    })}
  >
    {#each { length: count } as _, i}
      {const part = $derived(clamp(left - i, 0, 1))}
      {const x = $derived((i % columns) * cell + cell * 0.09)}
      {const y = $derived(Math.floor(i / columns) * cell + cell * 0.09)}
      <g class={['one', { munch: timer.running && part > 0 && part < 1 }]}>
        <g class="gone"><Draw art={skin} {x} {y} w={cell * 0.82} /></g>
        {#if part === 1}<Draw art={skin} {x} {y} w={cell * 0.82} />
        {:else if part > 0}
          <mask id="{id}-{i}" maskUnits="userSpaceOnUse" x={x - 9} y={y - 9} width={cell} height={cell}>
            <g transform="translate({x} {y}) scale({(cell * 0.82) / 100})">
              <rect x="-10" y="-10" width="120" height="120" fill="#fff" />
              {#each bites.slice(0, Math.ceil((1 - part) * 5 - 0.001)) as [bx, by, r]}<circle cx={bx} cy={by} {r} fill="#000" />{/each}
            </g>
          </mask>
          <g mask="url(#{id}-{i})"><Draw art={skin} {x} {y} w={cell * 0.82} /></g>
        {/if}
      </g>
    {/each}
  </svg>
  <div class="row">
    <output>{hms(Math.ceil(timer.remaining))}</output>
    <span>{timer.done ? 'All gone' : `${human(each)} each`}</span>
    <button disabled={!timer.duration} onclick={() => timer.toggle()}>{timer.running ? 'Pause' : timer.done ? 'Again' : 'Dig in'}</button>
  </div>
</div>

<style>
  .plate {
    width: 300px;
  }
  .gone {
    opacity: 0.16;
    filter: grayscale(1);
  }
  .one {
    transform-box: fill-box;
    transform-origin: center;
  }
  .munch {
    animation: munch 0.8s ease-in-out infinite alternate;
  }
  @keyframes munch {
    from {
      rotate: -3deg;
    }
    to {
      rotate: 3deg;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .munch {
      animation: none;
    }
  }
  .row {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 12px;
  }
  output {
    font-size: 34px;
    line-height: 1.1;
    font-weight: 750;
  }
  span {
    flex: 1;
    font-size: 15px;
    color: var(--tk-dim);
  }
  button {
    min-width: 82px;
    min-height: 46px;
    border-radius: 23px;
    font-weight: 700 !important;
    background: var(--tk-accent) !important;
    color: var(--tk-on-accent) !important;
  }
  button:disabled {
    opacity: 0.4;
  }
</style>
