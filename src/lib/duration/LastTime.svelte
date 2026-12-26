<script lang="ts">
  import { drag, slider } from '../core/gestures'
  import { cueChange } from '../core/feedback.svelte'
  import { brief, clamp, human } from '../core/time'
  import { habits as presets, type Habit } from '../skins/sets'

  let {
    value = $bindable(1500), habits = presets.work,
  }: {
    value?: number
    /** Past lengths of things, from your own log. */
    habits?: Habit[]
  } = $props()

  const W = 212
  const L = 92
  const typical = (h: Habit) => {
    const s = h.took.toSorted((a, b) => a - b)
    const m = s.length >> 1
    return Math.round((s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) / 60) * 60
  }
  // Room for the longest one on record, rounded up to a half hour.
  const max = $derived(Math.ceil(Math.max(3600, ...habits.flatMap((h) => h.took)) / 1800) * 1800)
  const X = (s: number) => L + (clamp(s, 0, max) / max) * (W - 8)
  const tall = $derived(habits.length * 46)
  const marks = $derived([0, 0.25, 0.5, 0.75, 1].map((k) => k * max))
  const usual = $derived(habits.find((h) => Math.abs(typical(h) - value) < 30))

  function set(next: number) {
    cueChange(value, next, 900)
    value = next
  }
  const read = (x: number) => clamp(Math.round((((x - L) / (W - 8)) * max) / 60) * 60, 0, max)
</script>

<div class="tk last">
  <svg
    viewBox="0 0 312 {tall + 66}"
    {...slider({ label: 'Duration, against past times', value, min: 0, max, text: `${human(value)}${usual ? `, usual for ${usual.name}` : ''}`, step: 60, big: 300, set })}
    {@attach drag({
      start: () => {},
      move: (p) => (p.px || p.py) && set(read(p.x)),
      end: (p, moved) => {
        const h = habits[Math.floor((p.y - 38) / 46)]
        if (moved) return
        // On a row: what that usually takes. Below them: right there.
        set(h ? typical(h) : read(p.x))
      },
    })}
  >
    {#each marks as m}
      <line x1={X(m)} x2={X(m)} y1="38" y2={tall + 40} class="grid" />
      <text x={X(m)} y={tall + 54} class="m">{m ? brief(m).replace(' 00m', '') : '0'}</text>
    {/each}
    {#each habits as h, i (h.name)}
      {const y = $derived(38 + i * 46)}
      <rect x="0" y={y + 2} width="312" height="42" rx="10" class={['row', { on: h === usual }]} />
      <text x="10" y={y + 23} class="name">{h.name}</text>
      {#each h.took as t}<circle cx={X(t)} cy={y + 23} r="5" class="was" />{/each}
      <rect x={X(typical(h)) - 3} y={y + 10} width="6" height="26" rx="3" class="typical" />
    {/each}
    <line x1={X(value)} x2={X(value)} y1="28" y2={tall + 40} class="now" />
    <rect x={clamp(X(value) - 42, 0, 228)} y="0" width="84" height="30" rx="15" class="tab" />
    <text x={clamp(X(value), 42, 270)} y="16" class="t">{brief(value)}</text>
  </svg>
  <p>{usual ? `What ${usual.name.toLowerCase()} usually takes` : 'Tap a row for its usual time, or slide'}</p>
</div>

<style>
  .last {
    width: 330px;
  }
  .grid {
    stroke: var(--tk-line);
  }
  .m {
    font-size: 13px;
    font-weight: 500;
  }
  .row {
    fill: var(--tk-surface);
    opacity: 0.75;
  }
  .row.on {
    opacity: 1;
    stroke: var(--tk-accent);
    stroke-width: 2.5;
  }
  .name {
    text-anchor: start;
    font-size: 15px;
  }
  .was {
    fill: var(--tk-accent);
    opacity: 0.42;
  }
  .typical {
    fill: var(--tk-accent);
  }
  .now {
    stroke: var(--tk-ink);
    stroke-width: 3;
  }
  .tab {
    fill: var(--tk-ink);
  }
  .t {
    fill: var(--tk-surface);
    font-size: 16px;
  }
  p {
    margin: 8px 0 0;
    font-size: 14px;
    text-align: center;
    color: var(--tk-dim);
  }
</style>
