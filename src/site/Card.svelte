<script lang="ts">
  import type { Design } from './catalog'
  import Looks from './Looks.svelte'
  import Readout from './Readout.svelte'
  import Stage from './Stage.svelte'
  import Verdict from './Verdict.svelte'

  let { design, frame = 0 }: { design: Design; frame?: number } = $props()
  let from = $state<number | null>(null)
</script>

<article class={design.kind}>
  <Stage {design} {frame} bind:from />
  <div class="head">
    <h2><a href="#{design.id}">{design.name}</a>{#if design.fresh}<span class="new">new</span>{/if}</h2>
    <Readout kind={design.kind} {from} />
  </div>
  <p>{design.how}</p>
  {#if design.swap}<Looks {design} most={6} />{/if}
  <div class="foot">
    <Verdict id={design.id} />
    <a class="open" href="#{design.id}">Test it</a>
  </div>
</article>

<style>
  article {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
    margin-top: 12px;
    min-height: 28px;
  }
  .head :global(.readout) {
    justify-content: flex-end;
    text-align: right;
  }
  h2 {
    margin: 0;
    font-size: 20px;
    line-height: 1.2;
  }
  h2 a {
    color: inherit;
    text-decoration: none;
  }
  h2 a:hover {
    text-decoration: underline;
  }
  .new {
    margin-left: 8px;
    padding: 1px 7px 2px;
    border-radius: 9px;
    font-size: 13px;
    vertical-align: 2px;
    background: var(--tk-band);
    color: var(--tk-on-band);
  }
  p {
    margin: 4px 0 12px;
    color: var(--quiet);
  }
  .foot {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    margin-top: auto;
  }
  .open {
    display: grid;
    align-items: center;
    min-height: 44px;
    font-weight: 650;
    color: inherit;
    text-underline-offset: 4px;
  }
</style>
