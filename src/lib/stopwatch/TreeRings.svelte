<script lang="ts">
  import { StopwatchTimer } from '../core/timers.svelte'
  import { arc, hms, human, polar } from '../core/time'

  let { timer = new StopwatchTimer() }: { timer?: StopwatchTimer } = $props()

  // One ring a minute. A quick look at the thickness of the trunk says how long it has been.
  const minutes = $derived(Math.floor(timer.elapsed / 60))
  const room = $derived([5, 10, 20, 30, 60, 120, 240].find((n) => minutes < n) ?? minutes + 1)
  const w = $derived(112 / room)
  const r = (m: number) => 14 + (m + 0.5) * w
  const tip = $derived(polar(140, 140, r(minutes), (timer.elapsed % 60) * 6))
  // Slightly uneven wood tones, fixed per ring.
  const tone = (m: number) => ((m * 37) % 11) / 11
</script>

<button class="tk rings" aria-label="{timer.running ? 'Pause' : 'Start'}. {human(timer.elapsed)}" onclick={() => timer.toggle()}>
  <svg viewBox="0 0 280 280" aria-hidden="true">
    <circle cx="140" cy="140" r="134" fill="var(--tk-surface)" />
    {#each { length: minutes } as _, m (m)}
      <circle cx="140" cy="140" r={r(m)} fill="none" stroke="color-mix(in oklab, #a9682f, #f0c27a {30 + tone(m) * 60}%)" stroke-width={Math.max(0.6, w * 0.86)} />
      {#if m % 5 === 4}<circle cx="140" cy="140" r={r(m) + w / 2} fill="none" stroke="#5a2f12" stroke-width="1.8" />{/if}
    {/each}
    {#each timer.laps as l}
      {const m = $derived(Math.floor(l / 60))}
      {const p = $derived(polar(140, 140, r(m), (l % 60) * 6))}
      <circle cx={p.x} cy={p.y} r="4" fill="var(--tk-ink)" />
    {/each}
    <path d={arc(140, 140, r(minutes), 0, (timer.elapsed % 60) * 6)} fill="none" stroke="#8a4b1c" stroke-width={Math.max(2, w * 0.86)} />
    <circle cx={tip.x} cy={tip.y} r="6" fill="#2f8f3f" />
    <circle cx="140" cy="140" r="13" fill="#5a2f12" />
    <g>
      <rect x="86" y="120" width="108" height="40" rx="20" fill="var(--tk-ink)" />
      <text x="140" y="141">{hms(Math.floor(timer.elapsed))}</text>
    </g>
  </svg>
  <span>{timer.running ? 'Growing. Tap to pause' : timer.elapsed ? 'Tap to keep growing' : 'Tap to plant'}</span>
</button>

<style>
  .rings {
    width: 280px;
    border: 0;
    background: none;
    font: inherit;
    cursor: pointer;
    padding: 0;
    text-align: center;
  }
  text {
    fill: var(--tk-surface);
    font-size: 25px;
    font-weight: 700;
  }
  span {
    display: block;
    margin-top: 6px;
    font-size: 15px;
  }
</style>
