<script lang="ts">
  import { app, median } from './app.svelte'
  import { designs, sections } from './catalog'

  const names = { works: 'Works', maybe: 'Maybe', no: 'Doesn’t' }
  const order = { works: 0, maybe: 1, undefined: 2, no: 3 }
  const rows = $derived(
    sections.map((s) => ({
      ...s,
      list: designs
        .filter((d) => d.kind === s.id)
        .map((d) => ({ ...d, verdict: app.verdicts[d.id], runs: app.trials[d.id]?.length ?? 0, typical: app.trials[d.id]?.length ? median(app.trials[d.id]) : null }))
        .toSorted((a, b) => order[`${a.verdict}` as keyof typeof order] - order[`${b.verdict}` as keyof typeof order] || (a.typical ?? 999) - (b.typical ?? 999)),
    })),
  )
  const slowest = $derived(Math.max(5, ...rows.flatMap((r) => r.list.map((d) => d.typical ?? 0))))
  const judged = $derived(Object.keys(app.verdicts).length)
  const any = $derived(judged > 0 || Object.keys(app.trials).length > 0 || Object.keys(app.notes).length > 0)
  let copied = $state('')
  let sure = $state(false)

  async function copy() {
    const text = rows
      .map((r) => `${r.tab}\n${r.list.map((d) => `- ${d.name}: ${d.verdict ? names[d.verdict] : 'not judged'}${d.typical ? `, typically ${d.typical.toFixed(1)} s over ${d.runs} ${d.runs === 1 ? 'run' : 'runs'}` : ''}${app.notes[d.id] ? `\n  “${app.notes[d.id].trim()}”` : ''}`).join('\n')}`)
      .join('\n\n')
    try {
      await navigator.clipboard.writeText(text)
      copied = 'Copied'
    } catch {
      copied = 'Copying was blocked'
    }
    setTimeout(() => (copied = ''), 2000)
  }
</script>

<main class="wrap results">
  <h1>{any ? `${judged} of ${designs.length} judged` : 'Nothing judged yet'}</h1>
  <p>Your verdicts, notes and timed runs, kept in this browser only. Best first in each group.</p>
  <div class="row">
    <button class="big" onclick={copy}>{copied || 'Copy as text'}</button>
    {#if any}
      <button
        onclick={() => {
          if (sure) {
            app.verdicts = {}
            app.trials = {}
            app.notes = {}
          }
          sure = !sure
        }}>{sure ? 'Really clear everything?' : 'Clear'}</button
      >
    {/if}
  </div>
  {#each rows as r (r.id)}
    <section class={r.id}>
      <h2>{r.tab}</h2>
      <ul>
        {#each r.list as d (d.id)}
          <li>
            <a href="#{d.id}">{d.name}</a>
            <span class="v {d.verdict}">{d.verdict ? names[d.verdict] : ''}</span>
            <span class="bar">{#if d.typical}<i style:width="{(d.typical / slowest) * 100}%"></i><b>{d.typical.toFixed(1)} s</b>{/if}</span>
            {#if app.notes[d.id]}<p class="said">{app.notes[d.id]}</p>{/if}
          </li>
        {/each}
      </ul>
    </section>
  {/each}
</main>

<style>
  .results {
    padding-block: 36px 64px;
  }
  h1 {
    margin: 0 0 6px;
    font-size: clamp(34px, 6vw, 64px);
    line-height: 1.05;
    font-weight: 780;
    font-stretch: 85%;
  }
  .row {
    display: flex;
    gap: 14px;
    align-items: center;
    margin: 18px 0 8px;
  }
  section {
    margin-top: 32px;
  }
  h2 {
    margin: 0;
    padding: 8px 14px;
    font-size: 20px;
    background: var(--tk-band);
    color: var(--tk-on-band);
    border-radius: 8px 8px 0 0;
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    display: grid;
    grid-template-columns: minmax(0, 13em) 5em minmax(0, 1fr);
    align-items: center;
    gap: 10px;
    min-height: 44px;
    padding-left: 14px;
    border-bottom: 1px solid var(--tk-line);
  }
  a {
    color: inherit;
    font-weight: 600;
    text-underline-offset: 4px;
  }
  .said {
    grid-column: 1 / -1;
    margin: 0 0 10px;
    white-space: pre-wrap;
    color: var(--quiet);
  }
  .v {
    font-weight: 700;
  }
  .no {
    color: var(--quiet);
    font-weight: 500;
  }
  .bar {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .bar i {
    height: 16px;
    border-radius: 3px;
    background: var(--tk-accent);
    max-width: calc(100% - 60px);
  }
  .bar b {
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
</style>
