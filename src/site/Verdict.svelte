<script lang="ts">
  import { app, type Verdict } from './app.svelte'

  let { id }: { id: string } = $props()
  const choices: [Verdict, string][] = [['works', 'Works'], ['maybe', 'Maybe'], ['no', 'Doesn’t']]
</script>

<div class="seg" role="group" aria-label="Your verdict">
  {#each choices as [v, name]}
    <button
      aria-pressed={app.verdicts[id] === v}
      onclick={() => {
        if (app.verdicts[id] === v) delete app.verdicts[id]
        else app.verdicts[id] = v
      }}>{name}</button
    >
  {/each}
</div>
