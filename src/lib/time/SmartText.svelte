<script lang="ts">
  import { cueChange } from '../core/feedback.svelte'
  import { clock, human, nowMinutes, parseTime, span } from '../core/time'

  let { value = $bindable(540), hour12 = true }: { value?: number; hour12?: boolean } = $props()

  let text = $state('')
  let base = $state(0)
  const read = $derived(text ? parseTime(text, base) : null)
  const tries = ['half past 7', 'quarter to 9', '1930', '7:30p', 'noon', '+45', 'in 20 min']
  const id = $props.id()

  function set(next: number | null) {
    if (next === null || next === value) return
    cueChange(value, next)
    value = next
  }
  function type(t: string) {
    text = t
    set(parseTime(t, base))
  }
</script>

<div class="tk smart">
  <div class="line">
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="22" />
      <line x1="24" y1="24" x2="24" y2="13" transform="rotate({value / 2} 24 24)" stroke-width="4" />
      <line x1="24" y1="24" x2="24" y2="7" transform="rotate({value * 6} 24 24)" stroke-width="2.5" />
    </svg>
    <input
      {id}
      aria-label="Type a time"
      autocomplete="off"
      autocapitalize="off"
      spellcheck="false"
      enterkeyhint="done"
      placeholder={clock(value, hour12)}
      value={text}
      onfocus={() => (base = value)}
      oninput={(e) => type(e.currentTarget.value)}
      onkeydown={(e) => {
        if (e.key === 'Enter') {
          text = ''
          base = value
        }
      }}
      onblur={() => (text = '')}
    />
  </div>
  <p aria-live="polite" class={{ bad: text && read === null }}>
    {#if text && read === null}
      Can’t read that yet
    {:else}
      {clock(value, hour12)}, {human(span(nowMinutes(), value) * 60)} from now
    {/if}
  </p>
  <div class="tries">
    {#each tries as t}
      <button
        onpointerdown={(e) => e.preventDefault()}
        onclick={() => {
          base = value
          type(t)
        }}>{t}</button
      >
    {/each}
  </div>
</div>

<style>
  .smart {
    width: 320px;
  }
  .line {
    display: flex;
    align-items: center;
    gap: 12px;
    border-bottom: 3px solid var(--tk-ink);
  }
  .line:focus-within {
    border-color: var(--tk-accent);
  }
  svg {
    width: 44px !important;
    flex: none;
    fill: none;
    stroke: var(--tk-accent);
    stroke-width: 3;
    stroke-linecap: round;
  }
  input {
    flex: 1;
    min-width: 0;
    border: 0;
    outline: 0 !important;
    background: none;
    color: inherit;
    font-family: inherit;
    font-size: min(30px, 9cqw);
    line-height: 1.9;
    font-weight: 650;
  }
  input::placeholder {
    color: var(--tk-ink);
    opacity: 0.45;
  }
  p {
    margin: 10px 0 18px;
    color: var(--tk-dim);
    font-size: 16px;
  }
  .bad {
    color: var(--tk-ink);
    font-weight: 650;
  }
  .tries {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .tries button {
    min-height: 36px;
    padding: 0 12px;
    border-radius: 18px;
    background: var(--tk-soft);
    font-size: 14px;
  }
</style>
