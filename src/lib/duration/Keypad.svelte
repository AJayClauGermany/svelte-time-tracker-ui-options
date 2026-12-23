<script lang="ts">
  import { Duration } from 'svelte-time'
  import { cue } from '../core/feedback.svelte'
  import { hms, human } from '../core/time'

  let { value = $bindable(1500) }: { value?: number } = $props()

  // Digits push in from the right, as on a microwave: 1, 3, 0 is 1:30.
  let digits = $state('')
  let mine = -1
  let fresh = true
  const read = (d: string) => Number(d.slice(-2)) + Number(d.slice(-4, -2)) * 60 + Number(d.slice(-6, -4)) * 3600
  $effect.pre(() => {
    if (value !== mine) {
      digits = hms(value).replaceAll(':', '').replace(/^0+/, '')
      mine = value
      fresh = true
    }
  })

  function put(next: string) {
    digits = next.replace(/^0+/, '').slice(0, 6)
    mine = value = read(digits)
  }
  function press(k: string) {
    if (k === '⌫') put(digits.slice(0, -1))
    else if (!fresh && digits.length + k.length > 6) return cue('limit')
    // The first digit of a new entry starts over, like a calculator.
    else put((fresh ? '' : digits) + k)
    fresh = false
    cue('press')
  }
  const shown = $derived(digits.padStart(6, '0'))
  const rolls = $derived(Number(digits.slice(-2)) > 59 || Number(digits.slice(-4, -2)) > 59)
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
<div
  class="tk keypad"
  role="group"
  aria-label="Type a duration, {human(value)}"
  tabindex="0"
  onfocusout={(e) => {
    // Moving between keys is still the same entry; leaving the pad ends it.
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) fresh = true
  }}
  onkeydown={(e) => {
    if (/^\d$/.test(e.key)) press(e.key)
    else if (e.key === 'Backspace') press('⌫')
  }}
>
  <output>
    {#each ['h', 'm', 's'] as u, i}
      <span class={{ dim: Number(shown.slice(0, i * 2 + 2)) === 0 }}>{shown.slice(i * 2, i * 2 + 2)}<small>{u}</small></span>
    {/each}
  </output>
  <p>{#if rolls}same as <Duration {value} unit="seconds" format="H:mm:ss" />{:else}{human(value)}{/if}</p>
  <div class="keys">
    {#each ['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', '⌫'] as k}
      <button onclick={() => press(k)} aria-label={k === '⌫' ? 'Delete' : k}>{k}</button>
    {/each}
  </div>
</div>

<style>
  .keypad {
    width: 250px;
    text-align: center;
  }
  output {
    display: flex;
    justify-content: space-between;
    font-size: min(46px, 15cqw);
    font-weight: 700;
    font-stretch: 85%;
    line-height: 1.1;
  }
  small {
    font-size: 0.4em;
    margin-left: 2px;
  }
  .dim {
    opacity: 0.3;
  }
  p {
    margin: 0 0 8px;
    height: 22px;
    font-size: 15px;
    color: var(--tk-dim);
  }
  .keys {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 5px;
  }
  .keys button {
    height: 48px;
    border-radius: 10px;
    background: var(--tk-surface);
    font-size: 21px;
    font-weight: 650;
  }
  .keys button:active {
    background: var(--tk-accent);
    color: var(--tk-on-accent);
  }
</style>
