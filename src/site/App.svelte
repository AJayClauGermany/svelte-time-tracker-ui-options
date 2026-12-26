<script lang="ts">
  import { onMount, tick } from 'svelte'
  import { remember } from './app.svelte'
  import Band from './Band.svelte'
  import Card from './Card.svelte'
  import { byId, designs, repo, sections, small, swappable } from './catalog'
  import Focus from './Focus.svelte'
  import Results from './Results.svelte'
  import Settings from './Settings.svelte'

  remember()

  let hash = $state(location.hash.slice(1))
  const design = $derived(byId.get(hash))
  const section = $derived(design ? undefined : (sections.find((s) => s.id === hash) ?? (hash === 'small' || hash === 'yours' || hash === 'results' ? undefined : sections[0])))
  const tab = $derived(design?.kind ?? section?.id ?? hash)
  const tabs = [...sections.map((s) => ({ id: s.id as string, tab: s.tab })), { id: 'yours', tab: 'Make it yours' }, { id: 'small', tab: 'Small screens' }, { id: 'results', tab: 'Results' }]

  async function go() {
    hash = location.hash.slice(1)
    await tick()
    scrollTo(0, 0)
    showTab()
  }
  // On a phone the tabs scroll sideways; keep the current one in view.
  function showTab() {
    document.querySelector('.tabs [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }
  onMount(showTab)
</script>

<svelte:window onhashchange={go} />

<nav class="top" aria-label="Sections">
  <div class="tabs">
    {#each tabs as t}<a href="#{t.id}" class={t.id} aria-current={tab === t.id ? 'page' : undefined}>{t.tab}</a>{/each}
  </div>
</nav>

{#if design}
  {#key design.id}<Focus {design} />{/key}
{:else if section}
  <Band {section} />
  <main class="wrap grid">
    {#each designs.filter((d) => d.kind === section.id) as d (d.id)}<Card design={d} />{/each}
  </main>
{:else if hash === 'yours'}
  <header class="plain wrap">
    <h1>Same controls, your pictures</h1>
    <p>{swappable.length} of the controls take a new look without touching how they work. Pick a ready-made one, or open a control to use any emoji or picture and copy the code. Colours change every control in the gallery.</p>
    <Settings kind="countdown" />
  </header>
  <main class="wrap grid">
    {#each swappable as d (d.id)}<Card design={d} />{/each}
  </main>
{:else if hash === 'small'}
  <header class="plain wrap">
    <h1>What still works at 200 pixels</h1>
    <p>Twelve controls in a frame the size of a watch face. Open any other control and pick “Watch” to see how it copes.</p>
    <Settings kind="countdown" />
  </header>
  <main class="wrap grid tight">
    {#each small as d (d.id)}<Card design={d} frame={200} />{/each}
  </main>
{:else}
  <Results />
{/if}

<footer>
  <div class="wrap">
    <p>{designs.length} controls in Svelte 5, built with <a href="https://github.com/orefalo/svelte-detent">svelte-detent</a> for the wheels and <a href="https://github.com/metonym/svelte-time">svelte-time</a> for live and formatted times. <a href={repo}>Source on GitHub</a></p>
    <p>Every control also works from the keyboard. Anything you drag takes the arrows, Page Up and Page Down.</p>
  </div>
</footer>

<style>
  .top {
    position: sticky;
    top: 0;
    z-index: 10;
    background: var(--bar);
    color: #fff;
  }
  .tabs {
    display: flex;
    max-width: 1320px;
    margin: auto;
    padding-inline: max(8px, 2vw);
    overflow-x: auto;
    scrollbar-width: none;
  }
  .tabs a {
    flex: none;
    display: grid;
    align-items: center;
    height: 48px;
    padding: 0 14px;
    color: inherit;
    text-decoration: none;
    font-weight: 600;
  }
  .tabs a:hover {
    text-decoration: underline;
    text-underline-offset: 4px;
  }
  .tabs a[aria-current] {
    background: var(--tk-band);
    color: var(--tk-on-band);
  }
  .tabs a:is(.yours, .small, .results)[aria-current] {
    background: var(--page);
    color: var(--tk-ink);
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr));
    gap: 40px 24px;
    padding-block: 32px 72px;
  }
  .tight {
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr));
  }
  .tight :global(.stage) {
    min-height: 260px;
  }
  .plain {
    padding-block: 32px 0;
  }
  .plain h1 {
    margin: 0 0 8px;
    font-size: clamp(34px, 6vw, 64px);
    line-height: 1.05;
    font-weight: 780;
    font-stretch: 85%;
  }
  .plain p {
    max-width: 62ch;
    margin: 0 0 14px;
  }
  footer {
    background: var(--bar);
    color: #fff;
    padding-block: 28px;
  }
  footer p {
    margin: 0 0 6px;
    max-width: 75ch;
  }
  footer a {
    color: inherit;
  }
</style>
