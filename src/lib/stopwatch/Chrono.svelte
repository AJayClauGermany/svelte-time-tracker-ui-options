<script lang="ts">
  import { StopwatchTimer } from '../core/timers.svelte'
  import { clamp, hms, human, pad, polar } from '../core/time'

  let { timer = new StopwatchTimer() }: { timer?: StopwatchTimer } = $props()

  const C = 150
  const key = (fn: () => void) => (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      fn()
    }
  }
  const side = () => (timer.running ? timer.lap() : timer.reset())
  let pressed = $state('')
  const lap = $derived(timer.elapsed - (timer.laps.at(-1) ?? 0))
</script>

<svg class="tk" viewBox="0 0 300 330" role="group" aria-label="Stopwatch, {human(timer.elapsed)}">
  <g class={['push', { down: pressed === 'top' }]} role="button" tabindex="0" aria-label={timer.running ? 'Stop' : 'Start'}
    onclick={() => timer.toggle()} onkeydown={key(() => timer.toggle())}
    onpointerdown={() => (pressed = 'top')} onpointerup={() => (pressed = '')} onpointerleave={() => (pressed = '')}>
    <rect x="100" y="0" width="100" height="54" fill="transparent" />
    <rect x="138" y="26" width="24" height="22" fill="var(--tk-dim)" />
    <rect x="124" y="6" width="52" height="25" rx="7" fill="var(--tk-ink)" />
  </g>
  <g transform="rotate(45 150 184)">
    <g class={['push', { down: pressed === 'side' }]} role="button" tabindex="0" aria-label={timer.running ? 'Lap' : 'Reset'}
      onclick={side} onkeydown={key(side)}
      onpointerdown={() => (pressed = 'side')} onpointerup={() => (pressed = '')} onpointerleave={() => (pressed = '')}>
      <rect x="118" y="14" width="64" height="40" fill="transparent" />
      <rect x="143" y="36" width="14" height="14" fill="var(--tk-dim)" />
      <rect x="134" y="22" width="32" height="18" rx="6" fill="var(--tk-ink)" />
    </g>
  </g>
  <text x="272" y="40" class="tip">{timer.running ? 'lap' : 'reset'}</text>
  <text x="90" y="18" class="tip end">{timer.running ? 'stop' : 'start'}</text>
  <g transform="translate(0 34)">
    <circle cx={C} cy={C} r="142" fill="var(--tk-ink)" />
    <circle cx={C} cy={C} r="131" fill="var(--tk-surface)" />
    {#each { length: 120 } as _, i}
      {const a = $derived(polar(C, C, 126, i * 3))}
      {const b = $derived(polar(C, C, i % 10 === 0 ? 112 : i % 2 ? 121 : 117, i * 3))}
      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--tk-ink)" stroke-width={i % 10 === 0 ? 3.5 : 1.2} />
    {/each}
    {#each { length: 12 } as _, i}
      {const t = $derived(polar(C, C, 98, i * 30))}
      <text x={t.x} y={t.y} class="n">{i * 5 || 60}</text>
    {/each}
    <!-- Minutes -->
    <circle cx={C} cy="106" r="27" fill="var(--tk-soft)" />
    {#each { length: 12 } as _, i}
      {const a = $derived(polar(C, 106, 26, i * 30))}{const b = $derived(polar(C, 106, 21, i * 30))}
      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--tk-ink)" stroke-width="1.5" />
    {/each}
    <line x1={C} y1="106" x2={C} y2="86" transform="rotate({(timer.elapsed / 3600) * 360} {C} 106)" class="small" />
    <text x={C} y="200" class="read">{hms(Math.floor(timer.elapsed))}<tspan class="cs">.{pad(Math.floor((timer.elapsed % 1) * 100))}</tspan></text>
    {#if timer.laps.length}
      <text x={C} y="224" class="lap">lap {timer.laps.length + 1}: {hms(Math.floor(lap))}</text>
      <line x1={C} y1={C + 20} x2={C} y2="32" transform="rotate({(clamp(timer.laps.at(-1)!, 0, 1e9) % 60) * 6} {C} {C})" class="split" />
    {/if}
    <g transform="rotate({(timer.elapsed % 60) * 6} {C} {C})">
      <line x1={C} y1={C + 30} x2={C} y2="28" class="sweep" />
      <circle cx={C} cy={C} r="8" fill="var(--tk-accent-line, var(--tk-accent))" />
    </g>
  </g>
</svg>

<style>
  svg {
    width: 282px;
  }
  .push {
    cursor: pointer;
    transition: translate 0.08s;
  }
  .push.down {
    translate: 0 7px;
  }
  .n {
    font-size: 17px;
  }
  .tip {
    font-size: 14px;
    text-anchor: start;
  }
  .tip.end {
    text-anchor: end;
  }
  .small {
    stroke: var(--tk-ink);
    stroke-width: 3;
    stroke-linecap: round;
  }
  .sweep {
    stroke: var(--tk-accent-line, var(--tk-accent));
    stroke-width: 4;
    stroke-linecap: round;
  }
  .split {
    stroke: var(--tk-ink);
    stroke-width: 2;
    opacity: 0.35;
  }
  .read {
    font-size: 27px;
    font-weight: 700;
  }
  .cs {
    font-size: 18px;
  }
  .lap {
    font-size: 13px;
  }
</style>
