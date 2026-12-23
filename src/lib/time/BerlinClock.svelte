<script lang="ts">
  import { cueChange } from '../core/feedback.svelte'
  import { clamp, clock } from '../core/time'

  let { value = $bindable(540), hour12 = true }: { value?: number; hour12?: boolean } = $props()

  // Berlin's Mengenlehreuhr of 1975: every lit lamp is a fixed amount of time, and you add them up.
  const rows = $derived([
    { n: 4, by: 300, lit: Math.floor(value / 300), of: 1440, each: '5 h each' },
    { n: 4, by: 60, lit: Math.floor((value % 300) / 60), of: 300, each: '1 h each' },
    { n: 11, by: 5, lit: Math.floor((value % 60) / 5), of: 60, each: '5 min each' },
    { n: 4, by: 1, lit: value % 5, of: 5, each: '1 min each' },
  ])
  function tap(row: (typeof rows)[number], i: number) {
    // Tap a dark lamp to light up to it; tap the last lit one to put it out.
    const count = i + 1 === row.lit ? i : i + 1
    const next = clamp(value + (count - row.lit) * row.by, 0, 1439)
    if (next >= 1440 || Math.floor(next / 60) > 23) return
    cueChange(value, next)
    value = next
  }
</script>

<div class="tk berlin" role="group" aria-label={clock(value, hour12)}>
  <div class="blink"></div>
  {#each rows as row (row.by)}
    <div class={['row', { thin: row.n === 11 }]}>
      {#each { length: row.n } as _, i}
        <button
          class={{ lit: i < row.lit, red: row.by >= 60 || (row.by === 5 && i % 3 === 2) }}
          aria-pressed={i < row.lit}
          aria-label="{(i + 1) * (row.by >= 60 ? row.by / 60 : row.by)} {row.by >= 60 ? 'hours' : 'minutes'}"
          onclick={() => tap(row, i)}
        ></button>
      {/each}
    </div>
    <small>{row.each}</small>
  {/each}
</div>

<style>
  .berlin {
    width: min(300px, 92cqw);
    text-align: center;
  }
  .blink {
    width: 30px;
    height: 30px;
    margin: 0 auto 8px;
    border-radius: 50%;
    background: #ffc400;
    border: 3px solid #2a2b30;
    animation: blink 2s steps(1) infinite;
  }
  @keyframes blink {
    50% {
      background: #57532f;
    }
  }
  .row {
    display: flex;
    gap: 3px;
    padding: 3px;
    border-radius: 10px;
    background: #2a2b30;
  }
  .row button {
    flex: 1;
    height: 38px;
    background: #57532f;
    transition: background 0.15s;
  }
  .row button:first-child {
    border-radius: 7px 2px 2px 7px;
  }
  .row button:last-child {
    border-radius: 2px 7px 7px 2px;
  }
  .row button.red {
    background: #5c3232;
  }
  .row button.lit {
    background: #ffc400;
  }
  .row button.lit.red {
    background: #ff3b2f;
  }
  small {
    display: block;
    margin: 2px 0 5px;
    font-size: 13px;
    color: var(--tk-dim);
  }
  @media (prefers-reduced-motion: reduce) {
    .blink {
      animation: none;
    }
  }
</style>
