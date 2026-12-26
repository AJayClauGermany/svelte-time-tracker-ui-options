<script lang="ts">
  import { app } from './app.svelte'
  import { designs, repo, sections, type Design } from './catalog'
  import Looks from './Looks.svelte'
  import MakeOwn from './MakeOwn.svelte'
  import Readout from './Readout.svelte'
  import Settings from './Settings.svelte'
  import Stage from './Stage.svelte'
  import Trial from './Trial.svelte'
  import Verdict from './Verdict.svelte'

  let { design }: { design: Design } = $props()

  let from = $state<number | null>(null)
  let busy = $state(false)
  let frame = $state(0)
  const sizes = [[0, 'Full'], [300, 'Small phone'], [240, 'Widget'], [180, 'Watch']] as const

  const group = $derived(designs.filter((x) => x.kind === design.kind))
  const i = $derived(group.indexOf(design))
  const next = $derived(group[(i + 1) % group.length])
  const back = $derived(group[(i - 1 + group.length) % group.length])
  const section = $derived(sections.find((s) => s.id === design.kind)!)
  const link = $derived(`${repo}/blob/main/${design.file}`)
</script>

<main class="focus wrap {design.kind}">
  <div class="stagecol">
    <Stage {design} {frame} bind:from bind:busy />
    <div class="under">
      <Readout kind={design.kind} {from} />
      <div class="seg" role="group" aria-label="Screen size">
        {#each sizes as [w, name]}<button aria-pressed={frame === w} onclick={() => (frame = w)}>{name}</button>{/each}
      </div>
    </div>
    {#if frame && (frame === 300 ? 320 : frame - 20) < design.min}<p class="note">Needs about {design.min} px each way, so expect it to be cut off here.</p>{/if}
    {#if design.swap}<div class="looks"><Looks {design} /></div>{/if}
    <Settings kind={design.kind} />
  </div>
  <div class="text">
    <a class="crumb" href="#{section.id}">All {section.tab.toLowerCase()} controls</a>
    <h1>{design.name}</h1>
    <p class="how">{design.how}</p>
    <h2>Good at</h2>
    <p>{design.good}</p>
    <h2>Watch out for</h2>
    <p>{design.watch}</p>
    {#if design.swap}<MakeOwn {design} />{/if}
    {#if design.kind !== 'stopwatch' && design.id !== 'own-units'}
      <h2>How fast is it?</h2>
      <Trial {design} {busy} touched={from !== null} />
    {/if}
    <h2>Does it work for you?</h2>
    <Verdict id={design.id} />
    <label class="note-in">
      What was hard, or good? <span>Goes into Results.</span>
      <textarea rows="2" value={app.notes[design.id] ?? ''} oninput={(e) => {
        if (e.currentTarget.value) app.notes[design.id] = e.currentTarget.value
        else delete app.notes[design.id]
      }}></textarea>
    </label>
    <p class="src"><a href={link}>Source: {design.file.split('/').at(-1)}</a></p>
  </div>
  <nav class="turn" aria-label="More controls">
    <a href="#{back.id}">Previous: {back.name}</a>
    <a href="#{next.id}">Next: {next.name}</a>
  </nav>
</main>

<style>
  .focus {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
    gap: 28px clamp(24px, 5vw, 72px);
    padding-block: 28px 56px;
    align-items: start;
  }
  @media (min-width: 821px) and (min-height: 800px) {
    .stagecol {
      position: sticky;
      top: 64px;
    }
  }
  .stagecol :global(.stage) {
    min-height: min(560px, 70vh);
  }
  .under {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin: 14px 0;
    font-size: 20px;
    min-height: 48px;
  }
  .note {
    margin: 0 0 12px;
    font-weight: 600;
  }
  .looks {
    margin-bottom: 14px;
  }
  .note-in {
    display: block;
    margin-top: 14px;
    font-weight: 600;
  }
  .note-in span {
    font-weight: 400;
    color: var(--quiet);
  }
  textarea {
    display: block;
    width: 100%;
    max-width: 60ch;
    margin-top: 6px;
    padding: 10px 12px;
    font: inherit;
    font-weight: 400;
    color: inherit;
    background: var(--page);
    border: 2px solid var(--tk-ink);
    border-radius: 10px;
    resize: vertical;
  }
  .crumb {
    color: inherit;
    text-underline-offset: 4px;
  }
  h1 {
    margin: 10px 0 4px;
    font-size: clamp(32px, 4.6vw, 52px);
    line-height: 1.05;
    font-weight: 780;
    font-stretch: 90%;
  }
  .how {
    font-size: 19px;
    margin: 0 0 20px;
  }
  h2 {
    margin: 22px 0 4px;
    font-size: 17px;
  }
  p {
    margin: 0;
    max-width: 60ch;
  }
  .src {
    margin-top: 22px;
  }
  .src a {
    color: inherit;
  }
  .turn {
    grid-column: 1 / -1;
    display: flex;
    justify-content: space-between;
    gap: 16px;
    padding-top: 18px;
    border-top: 2px solid var(--tk-ink);
  }
  .turn a {
    color: inherit;
    font-weight: 650;
    padding-block: 10px;
    text-underline-offset: 4px;
  }
  .turn a:last-child {
    text-align: right;
  }
  @media (max-width: 820px) {
    .focus {
      grid-template-columns: minmax(0, 1fr);
      padding-top: 16px;
    }
    .stagecol :global(.stage) {
      min-height: 380px;
    }
  }
</style>
