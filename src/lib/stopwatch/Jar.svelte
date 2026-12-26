<script lang="ts">
  import { type Art } from '../core/art'
  import Draw from '../core/Draw.svelte'
  import { StopwatchTimer } from '../core/timers.svelte'
  import { hms, human } from '../core/time'
  import { marks } from '../skins/marks'

  let {
    timer = new StopwatchTimer(), skin = marks.star, each = 60,
  }: {
    timer?: StopwatchTimer
    /** What drops in: one of `marks`, an emoji, a picture or a drawing. */
    skin?: Art
    /** Seconds between drops. */
    each?: number
  } = $props()

  // Sixty to a jar. Full jars move to the shelf.
  const total = $derived(Math.floor(timer.elapsed / each + 1e-6))
  const jars = $derived(Math.floor(total / 60))
  const inside = $derived(total % 60)
  const next = $derived((timer.elapsed / each) % 1)
  const S = 31
  // Rows of seven and six, settled into each other, each turned its own way.
  const spots = Array.from({ length: 60 }, (_, i) => {
    const pair = Math.floor(i / 13)
    const k = i % 13
    const [row, col] = k < 7 ? [pair * 2, k] : [pair * 2 + 1, k - 7]
    return { x: 38 + col * 27.5 + (row % 2 ? 13.75 : 0) + ((i * 5) % 7) - 3, y: 246 - row * 21.5 + ((i * 3) % 5) - 2, turn: ((i * 47) % 90) - 45 }
  })
</script>

<div class="tk jar">
  <button class="big" aria-label="{timer.running ? 'Pause' : 'Start'}. {human(timer.elapsed)}" onclick={() => timer.toggle()}>
    <svg viewBox="0 0 240 270" aria-hidden="true">
      <path d="M44 30H196C200 40 224 44 224 66V240C224 256 214 264 200 264H40C26 264 16 256 16 240V66C16 44 40 40 44 30Z" class="glass" />
      {#each { length: inside } as _, i (`${jars}-${i}`)}
        {const p = $derived(spots[i])}
        <g transform="translate({p.x} {p.y}) rotate({p.turn})"><g class={{ drop: timer.running && i === inside - 1 }}><Draw art={skin} x={-S / 2} y={-S / 2} w={S} /></g></g>
      {/each}
      <path d="M32 74V210" class="shine" />
      <rect x="38" y="18" width="164" height="14" rx="7" class="rim" />
      <!-- The next one grows at the mouth of the jar -->
      <g transform="translate(120 14) scale({0.25 + next * 0.75})" opacity={timer.elapsed ? 1 : 0.4}><Draw art={skin} x={-S / 2} y={-S / 2} w={S} /></g>
    </svg>
  </button>
  <div class="side">
    <output>{hms(Math.floor(timer.elapsed))}</output>
    <span>{total} so far, one every {human(each)}</span>
    {#if jars}
      <div class="shelf" aria-label="{jars} full {jars === 1 ? 'jar' : 'jars'}">
        {#each { length: Math.min(jars, 8) } as _}<svg viewBox="0 0 40 44" aria-hidden="true"><path d="M8 6H32C34 9 38 10 38 15V36Q38 42 32 42H8Q2 42 2 36V15C2 10 6 9 8 6Z" class="mini" /><rect x="7" y="1" width="26" height="5" rx="2" class="rim" /><Draw art={skin} x={9} y={15} w={22} /></svg>{/each}
      </div>
    {/if}
    <button class="act" onclick={() => timer.toggle()}>{timer.running ? 'Pause' : timer.elapsed ? 'Carry on' : 'Start'}</button>
    {#if timer.elapsed}<button class="act two" onclick={() => timer.reset()}>Tip it out</button>{/if}
  </div>
</div>

<style>
  .jar {
    display: grid;
    grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr);
    align-items: end;
    gap: 14px;
    width: 340px;
  }
  .glass {
    fill: var(--tk-surface);
    stroke: var(--tk-ink);
    stroke-width: 5;
  }
  .rim {
    fill: var(--tk-ink);
  }
  .shine {
    stroke: var(--tk-ink);
    stroke-width: 5;
    stroke-linecap: round;
    opacity: 0.12;
  }
  .mini {
    fill: var(--tk-surface);
    stroke: var(--tk-ink);
    stroke-width: 2.5;
  }
  .drop {
    animation: drop 0.55s cubic-bezier(0.5, 0, 0.8, 0.6);
  }
  @keyframes drop {
    from {
      translate: 0 -140px;
    }
    80% {
      translate: 0 0;
    }
    90% {
      translate: 0 -7px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .drop {
      animation: none;
    }
  }
  output {
    display: block;
    font-size: 30px;
    line-height: 1.1;
    font-weight: 750;
  }
  .side span {
    display: block;
    margin: 4px 0 12px;
    font-size: 14px;
    line-height: 1.3;
    color: var(--tk-dim);
  }
  .shelf {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin-bottom: 12px;
  }
  .shelf svg {
    width: 24px;
  }
  .act {
    display: block;
    width: 100%;
    min-height: 44px;
    margin-top: 6px;
    border-radius: 22px;
    font-weight: 650 !important;
    background: var(--tk-accent) !important;
    color: var(--tk-on-accent) !important;
  }
  .act.two {
    background: var(--tk-soft) !important;
    color: var(--tk-ink) !important;
  }
</style>
