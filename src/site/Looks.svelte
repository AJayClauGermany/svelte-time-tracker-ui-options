<script lang="ts">
  import { cue, Draw, type Art, type ColumnSkin, type DialSkin, type FillSkin } from '../lib'
  import { app, OWN } from './app.svelte'
  import type { Design } from './catalog'

  /** Buttons for the looks a control comes with. `most` keeps a card to one row. */
  let { design, most = Infinity }: { design: Design; most?: number } = $props()

  const swap = $derived(design.swap!)
  const keys = $derived([...(swap.bare ? [''] : []), ...Object.keys(swap.options)])
  const shown = $derived(keys.slice(0, most))
  const own = $derived(app.pictures[design.id] ?? app.looks[design.id]?.art)
  const now = $derived(app.looks[design.id]?.key ?? swap.usual ?? keys[0])
  const more = $derived(keys.length > most || swap.own)

  const label = (k: string) => {
    if (!k) return swap.bare!
    const o = swap.options[k] as { name?: string }
    return o.name ?? k[0].toUpperCase() + k.slice(1)
  }
  /** Something small to stand for a whole skin. Sets of things show their first few. */
  function thumb(k: string): Art[] {
    const o = swap.options[k] as Record<string, unknown>
    if (!o) return []
    if (Array.isArray(o)) return o.slice(0, 3).flatMap((x) => (x.art ? [x.art] : []))
    if ('shapes' in o) return [o as unknown as Art]
    if ('cavity' in o) {
      const f = o as unknown as FillSkin
      return [{ box: 200, shapes: [...(f.back ?? []), { d: f.cavity!, fill: f.liquid }, ...(f.front ?? [])] }]
    }
    return [(o.art ?? o.mover ?? o.head) as Art].filter(Boolean)
  }
  const column = (k: string) => (swap.from === 'columns' ? (swap.options[k] as ColumnSkin) : undefined)
  const dial = (k: string) => (swap.from === 'dials' ? (swap.options[k] as DialSkin) : undefined)
  function pick(key: string) {
    app.looks[design.id] = key === OWN ? { ...app.looks[design.id], key } : { key }
    cue('press')
  }
</script>

<div class="looks" role="group" aria-label="Look">
  {#each shown as k (k)}
    {const arts = $derived(thumb(k))}
    {const c = $derived(column(k))}
    {const w = $derived(dial(k))}
    <button class={{ wide: !arts.length && !c, many: arts.length > 1 }} aria-pressed={now === k} aria-label={label(k)} title={label(k)} onclick={() => pick(k)}>
      {#if c}
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <rect x="26" y="42" width="48" height="46" fill={c.fill} /><rect x="62" y="42" width="12" height="46" fill={c.shade} />
          {#if c.tip}<Draw art={c.tip} x={26} y={14} w={48} h={28} />{/if}
        </svg>
      {:else if w?.dial}
        <svg viewBox="0 0 300 300" aria-hidden="true">
          <Draw art={w.art} w={300} />
          <g transform="translate({w.dial.x} {w.dial.y}) scale({w.dial.r / 108})">
            <circle r="108" fill={w.face} />
            {#if w.faceArt}<Draw art={w.faceArt} x={-108} y={-108} w={216} />{/if}
            <circle r="54" fill={w.grip} />
          </g>
          {#if w.over}<Draw art={w.over} w={300} />{/if}
        </svg>
      {:else}
        {#each arts as a}<svg viewBox="0 0 100 100" aria-hidden="true"><Draw art={a} x={6} y={6} w={88} /></svg>{:else}{label(k)}{/each}
      {/if}
    </button>
  {/each}
  {#if own && swap.own}
    <button aria-pressed={now === OWN} aria-label="Your own" title="Your own" onclick={() => pick(OWN)}><svg viewBox="0 0 100 100" aria-hidden="true"><Draw art={own} x={6} y={6} w={88} /></svg></button>
  {/if}
  {#if most < Infinity && more}<a href="#{design.id}">{keys.length > most ? `All ${keys.length}` : 'Your own'}</a>{/if}
</div>

<style>
  .looks {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    margin-bottom: 12px;
  }
  button {
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 44px;
    height: 44px;
    padding: 5px;
    border-radius: 12px;
    font-size: 14px;
    font-weight: 600;
    background: var(--stage);
  }
  .wide,
  .many {
    padding: 5px 11px;
  }
  button[aria-pressed='true'] {
    box-shadow: inset 0 0 0 3px var(--tk-ink);
  }
  svg {
    display: block;
    width: 34px;
    height: 34px;
    overflow: visible;
  }
  .many svg {
    width: 26px;
  }
  a {
    margin-left: 2px;
    white-space: nowrap;
    font-size: 15px;
    line-height: 44px;
    font-weight: 600;
    color: inherit;
    text-underline-offset: 4px;
  }
</style>
