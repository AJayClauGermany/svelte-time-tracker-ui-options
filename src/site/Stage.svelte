<script lang="ts">
  import { app } from './app.svelte'
  import type { Design } from './catalog'
  import Demo from './Demo.svelte'

  let {
    design, frame = 0, from = $bindable(null), busy = $bindable(false),
  }: { design: Design; frame?: number; from?: number | null; busy?: boolean } = $props()

  let seen = $state(false)
  let clear: ReturnType<typeof setTimeout> | undefined

  function touch() {
    clearTimeout(clear)
    from ??= app.amount(design.kind)
  }
  function rest() {
    busy = false
    clearTimeout(clear)
    clear = setTimeout(() => (from = null), 1600)
  }
  // Build a control only once it is close to the screen, so a phone isn't running sixteen at load.
  function watch(el: HTMLElement) {
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          seen = true
          io.disconnect()
        }
      },
      { rootMargin: '300px' },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      clearTimeout(clear)
    }
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  class="stage {design.kind}"
  style={app.colours}
  onpointerdowncapture={() => {
    busy = true
    touch()
  }}
  onkeydowncapture={touch}
  onkeyup={rest}
  {@attach watch}
>
  <div class={['frame', { watch: frame }]} style:width={frame ? `${frame}px` : '100%'} style:height={frame ? `${frame === 300 ? 380 : frame}px` : 'auto'}>
    {#if seen}<Demo {design} />{/if}
  </div>
</div>

<svelte:window onpointerup={() => busy && rest()} onpointercancel={() => busy && rest()} />

<style>
  .stage {
    display: grid;
    place-items: center;
    min-height: 372px;
    padding: 16px 12px;
    background: var(--stage);
    border-radius: 10px;
  }
  .frame {
    display: grid;
    place-items: center;
    max-width: 100%;
    container-type: inline-size;
    grid-template-columns: minmax(0, 1fr);
  }
  .frame.watch {
    padding: 10px;
    border-radius: 34px;
    background: var(--page);
    --tk-surface: var(--stage);
    box-shadow: 0 0 0 7px var(--tk-ink);
    overflow: hidden;
  }
</style>
