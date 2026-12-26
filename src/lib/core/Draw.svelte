<script lang="ts">
  import { isAddress, type Art } from './art'

  /** Draws any art inside an <svg>, fitted to a rectangle. */
  let { art, x = 0, y = 0, w = 100, h = w, cover = false }: { art: Art; x?: number; y?: number; w?: number; h?: number; cover?: boolean } = $props()

  const src = $derived(typeof art === 'string' ? (isAddress(art) ? art : '') : 'src' in art ? art.src : '')
  const fill = $derived(cover || (typeof art === 'object' && 'src' in art && art.fit === 'cover'))
  const place = $derived.by(() => {
    const box = typeof art === 'object' && 'shapes' in art ? (art.box ?? 100) : 100
    const [bw, bh] = Array.isArray(box) ? box : [box, box]
    const k = (fill ? Math.max : Math.min)(w / bw, h / bh)
    return `translate(${x + (w - bw * k) / 2} ${y + (h - bh * k) / 2}) scale(${k})`
  })
</script>

{#if src}
  <image href={src} {x} {y} width={w} height={h} preserveAspectRatio="xMidYMid {fill ? 'slice' : 'meet'}" />
{:else if typeof art === 'string'}
  <text x={x + w / 2} y={y + h / 2} class="glyph" style:font-size="{Math.min(w, h) * 0.84}px">{art}</text>
{:else if 'shapes' in art}
  <g transform={place}>
    {#each art.shapes as s}
      <path d={s.d} fill={s.fill ?? (s.stroke ? 'none' : 'currentColor')} stroke={s.stroke} stroke-width={s.width} opacity={s.opacity} stroke-linecap="round" stroke-linejoin="round" />
    {/each}
  </g>
{/if}

<style>
  .glyph {
    text-anchor: middle;
    dominant-baseline: central;
    pointer-events: none;
  }
</style>
