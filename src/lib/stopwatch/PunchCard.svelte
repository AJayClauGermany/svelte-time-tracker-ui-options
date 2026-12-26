<script lang="ts" module>
  /** One spell of work. `from` and `to` are places on the stopwatch, in seconds; `to` is null while it runs. */
  export interface Punch {
    at: Date
    from: number
    to: number | null
  }
</script>

<script lang="ts">
  import { untrack } from 'svelte'
  import { cue } from '../core/feedback.svelte'
  import { StopwatchTimer } from '../core/timers.svelte'
  import { clock, hms, human } from '../core/time'

  let {
    timer = new StopwatchTimer(), hour12 = true, name = 'Today', rows = $bindable([]),
  }: {
    timer?: StopwatchTimer
    hour12?: boolean
    name?: string
    /** Everything stamped so far. Bind it to save the record. */
    rows?: Punch[]
  } = $props()

  // Every start and stop is stamped on the card, so breaks are on record without anyone entering them.
  const row = (at: number, from: number, to: number | null): Punch => ({ at: new Date(at), from, to })
  // Time already on the clock when the card is first used goes in as one entry.
  let on = untrack(() => {
    if (timer.elapsed && !rows.length) rows = [row(Date.now() - timer.elapsed * 1000, 0, timer.running ? null : timer.elapsed)]
    return timer.running
  })

  $effect(() => {
    const running = timer.running
    if (running === on) return
    on = running
    untrack(() => {
      if (running) rows = [...rows, row(Date.now(), timer.elapsed, null)]
      else if (rows.length) rows = [...rows.slice(0, -1), { ...rows[rows.length - 1], to: timer.elapsed }]
    })
  })
  $effect(() => {
    if (timer.elapsed === 0 && !timer.running && rows.length) rows = []
  })
  const time = (r: Punch, sec: number) => {
    const d = new Date(r.at.getTime() + sec * 1000)
    return clock(d.getHours() * 60 + d.getMinutes(), hour12)
  }
  const shown = $derived(rows.slice(-4))
  const spent = (r: Punch) => Math.max(0, (r.to ?? timer.elapsed) - r.from)
  // Stamps never land quite straight.
  const tilt = (r: Punch, k: number) => ((r.at.getTime() / 1000 + k * 7) % 5) - 2.5
</script>

<div class="tk punch">
  <div class="card">
    <div class="head"><b>{name}</b><output>{hms(Math.floor(timer.elapsed))}</output></div>
    <table>
      <thead><tr><th>In</th><th>Out</th><th>Worked</th></tr></thead>
      <tbody>
        {#each { length: 4 } as _, i}
          {const r = $derived(shown[i])}
          <tr>
            <td>{#if r}<i style:rotate="{tilt(r, 0)}deg">{time(r, 0)}</i>{/if}</td>
            <td>{#if r && r.to !== null}<i style:rotate="{tilt(r, 1)}deg">{time(r, spent(r))}</i>{/if}</td>
            <td>{r ? (spent(r) < 60 ? `${Math.floor(spent(r))} s` : human(Math.floor(spent(r) / 60) * 60)) : ''}</td>
          </tr>
        {/each}
      </tbody>
    </table>
    {#if rows.length > 4}<small>{rows.length - 4} earlier</small>{/if}
  </div>
  <div class="slot" aria-hidden="true"></div>
  <div class="row">
    <button class={{ out: timer.running }} onclick={() => timer.toggle()}>{timer.running ? 'Clock out' : 'Clock in'}</button>
    {#if rows.length}<button class="new" onclick={() => { timer.reset(); cue('major') }}>New card</button>{/if}
  </div>
</div>

<style>
  .punch {
    width: 300px;
  }
  .card {
    position: relative;
    margin: 0 12px;
    padding: 14px 14px 26px;
    border-radius: 10px 10px 0 0;
    background: #f8ecc9;
    color: #2b2415;
    clip-path: polygon(20px 0, 100% 0, 100% 100%, 0 100%, 0 20px);
  }
  .head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    padding-left: 10px;
  }
  output {
    font-size: 28px;
    line-height: 1.1;
    font-weight: 750;
  }
  table {
    width: 100%;
    margin-top: 8px;
    border-collapse: collapse;
    table-layout: fixed;
    font-size: 14px;
  }
  th {
    text-align: left;
    font-weight: 600;
    padding: 4px 6px;
  }
  td {
    height: 34px;
    padding: 0 6px;
    border: 1.5px solid #cdb98a;
    white-space: nowrap;
  }
  i {
    display: inline-block;
    font-style: normal;
    font-weight: 700;
    color: #b3261a;
    animation: stamp 0.18s ease-in;
  }
  @keyframes stamp {
    from {
      scale: 1.6;
      opacity: 0;
    }
  }
  small {
    position: absolute;
    left: 20px;
    bottom: 7px;
    font-size: 13px;
  }
  .slot {
    position: relative;
    height: 22px;
    border-radius: 11px;
    background: var(--tk-ink);
    margin-top: -8px;
  }
  .row {
    display: flex;
    gap: 8px;
    margin-top: 12px;
  }
  button {
    flex: 1;
    min-height: 50px;
    border-radius: 25px;
    font-weight: 700 !important;
    background: var(--tk-accent) !important;
    color: var(--tk-on-accent) !important;
  }
  .out {
    background: var(--tk-ink) !important;
    color: var(--tk-surface) !important;
  }
  .new {
    flex: none;
    padding: 0 16px !important;
    font-weight: 600 !important;
    background: var(--tk-soft) !important;
    color: var(--tk-ink) !important;
  }
</style>
