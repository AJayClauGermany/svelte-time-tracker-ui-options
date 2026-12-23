<script lang="ts">
  import { cueChange } from '../core/feedback.svelte'
  import { clock, mod } from '../core/time'

  let { value = $bindable(540), hour12 = true }: { value?: number; hour12?: boolean } = $props()

  const rows = ['ITLISASAMPM', 'ACQUARTERDC', 'TWENTYFIVEX', 'HALFSTENFTO', 'PASTERUNINE', 'ONESIXTHREE', 'FOURFIVETWO', 'EIGHTELEVEN', 'SEVENTWELVE', 'TENSEOCLOCK']
  // [row, column, letters, what it means]
  const words: [number, number, number, string][] = [
    [0, 0, 2, 'it'], [0, 3, 2, 'is'], [0, 7, 2, 'am'], [0, 9, 2, 'pm'],
    [1, 2, 7, 'q'], [2, 0, 6, 'm20'], [2, 6, 4, 'm5'], [3, 0, 4, 'half'], [3, 5, 3, 'm10'],
    [3, 9, 2, 'to'], [4, 0, 4, 'past'], [4, 7, 4, 'h9'], [5, 0, 3, 'h1'], [5, 3, 3, 'h6'], [5, 6, 5, 'h3'],
    [6, 0, 4, 'h4'], [6, 4, 4, 'h5'], [6, 8, 3, 'h2'], [7, 0, 5, 'h8'], [7, 5, 6, 'h11'],
    [8, 0, 5, 'h7'], [8, 5, 6, 'h12'], [9, 0, 3, 'h10'], [9, 5, 6, 'oclock'],
  ]
  const slot = $derived(Math.floor((value % 60) / 5) * 5)
  const toNext = $derived(slot > 30)
  const by = $derived(toNext ? 60 - slot : slot)
  const hour = $derived(mod(Math.floor(value / 60) + (toNext ? 1 : 0), 24))
  const lit = $derived(
    new Set([
      'it', 'is', value >= 720 ? 'pm' : 'am', `h${hour % 12 || 12}`,
      ...(by === 0 ? ['oclock'] : [toNext ? 'to' : 'past']),
      ...(by === 30 ? ['half'] : by === 15 ? ['q'] : by === 25 ? ['m20', 'm5'] : by ? [`m${by}`] : []),
    ]),
  )

  /** Rebuild the time from "<by> past|to <hour>". */
  function say(nextBy: number, to: boolean, h = hour) {
    set(mod(h * 60 + (to && nextBy !== 30 ? -nextBy : nextBy), 1440))
  }
  function set(next: number) {
    cueChange(value, next)
    value = next
  }
  function tap(w: string) {
    if (w === 'am' || w === 'pm') set(mod(value, 720) + (w === 'pm' ? 720 : 0))
    else if (w === 'oclock') say(0, false)
    else if (w === 'half') say(30, false)
    else if (w === 'q') say(15, toNext)
    else if (w === 'm10') say(10, toNext)
    // "Twenty" and "five" combine, so tapping one while the other is lit adds or removes it.
    else if (w === 'm20') say(by === 25 ? 5 : by === 5 ? 25 : 20, toNext)
    else if (w === 'm5') say(by === 25 ? 20 : by === 20 ? 25 : 5, toNext)
    else if (w === 'past') say(by || 5, false)
    else if (w === 'to') say(by === 30 ? 25 : by || 5, true)
    else if (w[0] === 'h') say(by, toNext, (Number(w.slice(1)) % 12) + (hour >= 12 ? 12 : 0))
  }
  const cells = rows.map((r, y) => {
    const out: { text: string; word?: string }[] = []
    let x = 0
    while (x < r.length) {
      const w = words.find((w) => w[0] === y && w[1] === x)
      out.push(w ? { text: r.slice(x, x + w[2]), word: w[3] } : { text: r[x] })
      x += w ? w[2] : 1
    }
    return out
  })
</script>

<div class="tk words" role="group" aria-label={clock(value, hour12)}>
  {#each cells as row}
    {#each row as c}
      {#if c.word && c.word !== 'it' && c.word !== 'is'}
        <button class={{ lit: lit.has(c.word) }} aria-pressed={lit.has(c.word)} aria-label={c.text.toLowerCase()} style:grid-column="span {c.text.length}" onclick={() => tap(c.word!)}>
          {#each c.text as l}<span>{l}</span>{/each}
        </button>
      {:else}
        <i class={{ lit: c.word }} aria-hidden="true" style:grid-column="span {c.text.length}">{#each c.text as l}<span>{l}</span>{/each}</i>
      {/if}
    {/each}
  {/each}
</div>

<style>
  .words {
    display: grid;
    grid-template-columns: repeat(11, 1fr);
    width: min(300px, 88cqw);
    padding: 3cqw;
    border-radius: 14px;
    background: #111318;
    font-weight: 700;
    font-size: min(19px, 5.4cqw);
  }
  button,
  i {
    display: flex;
    font-style: normal;
    line-height: 1.45;
    border-radius: 4px !important;
    color: #5d6270 !important;
    transition: color 0.25s, text-shadow 0.25s;
  }
  span {
    flex: 1;
    text-align: center;
  }
  button:hover {
    color: #b9bfd0 !important;
  }
  .words :focus-visible {
    outline-color: #fff;
    outline-offset: -2px;
  }
  .lit,
  .lit:hover {
    color: #fff !important;
    text-shadow: 0 0 14px rgb(150 190 255 / 0.9);
  }
</style>
