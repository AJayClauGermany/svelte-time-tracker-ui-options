<script lang="ts">
  import { app } from './app.svelte'
  import type { Design } from './catalog'

  let { design }: { design: Design } = $props()
  const View = $derived(design.view)
  const look = $derived(app.dress(design))
</script>

{#if design.kind === 'time'}
  <View bind:value={app.time} hour12={app.hour12} {...look} />
{:else if design.kind === 'duration'}
  <View bind:value={app.duration} {...look} />
{:else if design.kind === 'countdown'}
  <View timer={app.countdown} hour12={app.hour12} {...look} />
{:else if design.kind === 'stopwatch'}
  <View timer={app.stopwatch} hour12={app.hour12} {...look} />
{:else}
  <View bind:start={app.start} bind:end={app.end} hour12={app.hour12} {...look} />
{/if}
