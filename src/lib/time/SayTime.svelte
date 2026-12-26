<script lang="ts">
  import { cue } from '../core/feedback.svelte'
  import { clock, parseSpoken } from '../core/time'

  let { value = $bindable(540), hour12 = true, lang = 'en-US' }: { value?: number; hour12?: boolean; lang?: string } = $props()

  // Speech recognition is not in TypeScript's DOM types yet.
  interface Ear {
    lang: string
    interimResults: boolean
    maxAlternatives: number
    start(): void
    stop(): void
    abort(): void
    onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null
    onerror: ((e: { error: string }) => void) | null
    onend: (() => void) | null
  }
  const w = (typeof window === 'undefined' ? {} : window) as { SpeechRecognition?: new () => Ear; webkitSpeechRecognition?: new () => Ear }
  const Recognition = w.SpeechRecognition ?? w.webkitSpeechRecognition

  let ear: Ear | undefined
  let on = $state(false)
  let heard = $state('')
  let note = $state('')
  let before = $state<number | null>(null)

  function understand(options: string[]) {
    for (const o of options) {
      const t = parseSpoken(o, value)
      if (t === null) continue
      before = value
      value = t
      cue('major')
      return true
    }
    return false
  }
  function listen() {
    if (!Recognition) return
    if (on) return ear?.stop()
    heard = note = ''
    before = null
    ear = new Recognition()
    ear.lang = lang
    ear.interimResults = true
    ear.maxAlternatives = 4
    ear.onresult = (e) => {
      const r = e.results[e.results.length - 1]
      heard = r[0].transcript
      if (r.isFinal && !understand(Array.from(r, (a) => a.transcript))) {
        note = 'That didn’t sound like a time.'
        cue('limit')
      }
    }
    ear.onerror = (e) => {
      note = e.error === 'not-allowed' ? 'The microphone is blocked for this page.' : e.error === 'no-speech' ? 'Didn’t hear anything.' : 'Listening didn’t work this time.'
    }
    ear.onend = () => (on = false)
    ear.start()
    on = true
    cue('press')
  }
  $effect(() => () => ear?.abort())
</script>

<div class="tk say">
  <output>{clock(value, hour12)}</output>
  <button class={['mic', { on }]} disabled={!Recognition} aria-pressed={on} aria-label={on ? 'Stop listening' : 'Say a time'} onclick={listen}>
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <rect x="38" y="16" width="24" height="42" rx="12" fill="currentColor" />
      <path d="M27 46V48A23 23 0 0 0 73 48V46M50 71V84M36 84H64" />
    </svg>
  </button>
  <p aria-live="polite">
    {#if !Recognition}This browser can’t listen. Try Chrome or Safari.
    {:else if note}{note}
    {:else if heard}“{heard}”{#if before !== null && !on}<button class="undo" onclick={() => { value = before!; before = null; heard = '' }}>Undo</button>{/if}
    {:else if on}Listening…
    {:else}Tap, then say “quarter to nine” or “in twenty minutes”{/if}
  </p>
</div>

<style>
  .say {
    width: 280px;
    text-align: center;
  }
  output {
    display: block;
    font-size: 48px;
    line-height: 1.1;
    font-weight: 750;
  }
  .mic {
    position: relative;
    width: 112px;
    height: 112px;
    margin: 18px auto;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: var(--tk-accent) !important;
    color: var(--tk-on-accent) !important;
  }
  .mic:disabled {
    opacity: 0.35;
    cursor: default;
  }
  .mic svg {
    width: 68px;
  }
  path {
    fill: none;
    stroke: currentColor;
    stroke-width: 7;
    stroke-linecap: round;
  }
  .on::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 50%;
    border: 5px solid var(--tk-accent);
    animation: hear 1.1s ease-out infinite;
  }
  @keyframes hear {
    to {
      scale: 1.4;
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .on::before {
      animation: none;
      scale: 1.14;
    }
  }
  p {
    min-height: 48px;
    margin: 0;
    font-size: 16px;
    line-height: 1.4;
  }
  .undo {
    margin-left: 8px;
    text-decoration: underline;
    text-underline-offset: 3px;
  }
</style>
