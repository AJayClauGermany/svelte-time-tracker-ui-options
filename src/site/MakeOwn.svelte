<script lang="ts">
  import { cue, dials, type DialSkin } from '../lib'
  import { plainDial } from '../lib/skins/dials'
  import { app, OWN, type Look } from './app.svelte'
  import type { Design } from './catalog'

  /** Dress a control in the visitor's own emoji or picture, and show the code for whatever is on it now. */
  let { design }: { design: Design } = $props()

  const swap = $derived(design.swap!)
  const look = $derived<Look>(app.looks[design.id] ?? { key: '' })
  const file = $derived(design.file.split('/').at(-1)!.replace('.svelte', ''))
  const isDial = $derived(swap.from === 'dials')
  let error = $state('')
  let copied = $state('')

  // The kitchen timer's dial, as it is now: the look's own settings with the visitor's on top.
  const dial = $derived.by(() => {
    const base = (look.key === OWN ? plainDial : (swap.options[look.key || 'tomato'] ?? dials.tomato)) as DialSkin
    return { ...plainDial, ...base, ...look.tune }
  })
  function tune(change: Look['tune']) {
    app.looks[design.id] = { ...look, key: look.key || 'tomato', tune: { ...look.tune, ...change } }
  }
  const colours = [['face', 'Dial'], ['ink', 'Numbers'], ['grip', 'Knob'], ['handle', 'Handle']] as const
  const places = [['x', 'Across'], ['y', 'Down'], ['r', 'Size']] as const
  const hex = (c: string | undefined) => (c && /^#[0-9a-f]{6}$/i.test(c) ? c : '#1f4bff')

  function emoji(text: string) {
    // One symbol, however many code points it is made of.
    const first = [...new Intl.Segmenter().segment(text.trim())].at(-1)?.segment
    if (!first) return
    delete app.pictures[design.id]
    app.looks[design.id] = { key: OWN, art: first, tune: look.key === OWN ? look.tune : undefined }
    cue('press')
  }
  /** Shrink a picture before keeping it, since it is stored in the browser. */
  async function upload(f: File | undefined) {
    error = ''
    if (!f) return
    const url = URL.createObjectURL(f)
    try {
      const img = new Image()
      img.src = url
      await img.decode()
      // An SVG without a size reports none.
      const [iw, ih] = [img.naturalWidth || 480, img.naturalHeight || 480]
      const k = Math.min(1, 480 / Math.max(iw, ih))
      const c = document.createElement('canvas')
      c.width = Math.max(1, Math.round(iw * k))
      c.height = Math.max(1, Math.round(ih * k))
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
      app.pictures[design.id] = c.toDataURL('image/webp', 0.88)
      app.looks[design.id] = { key: OWN, tune: look.key === OWN ? look.tune : undefined }
      cue('press')
    } catch {
      error = 'That file could not be read as a picture.'
    } finally {
      URL.revokeObjectURL(url)
    }
  }

  const literal = (v: unknown): string =>
    typeof v === 'string' ? `'${v}'` : typeof v === 'object' && v ? `{ ${Object.entries(v).map(([k, x]) => `${k}: ${literal(x)}`).join(', ')} }` : String(v)
  const code = $derived.by(() => {
    const own = look.key === OWN
    const art = app.pictures[design.id] ? '/your-picture.png' : (look.art ?? '')
    const preset = look.key ? `${swap.from}.${look.key}` : ''
    const bind = { time: 'bind:value', duration: 'bind:value', countdown: '{timer}', stopwatch: '{timer}', range: 'bind:start bind:end' }[design.kind]
    let given = ''
    if (own) given = look.tune ? `${swap.prop}={{ art: '${art}', ${literal(look.tune).slice(2)}}` : `${swap.prop}="${art}"`
    else if (preset) given = look.tune ? `${swap.prop}={{ ...${preset}, ${literal(look.tune).slice(2)}}` : `${swap.prop}={${preset}}`
    const lines = [`import ${file} from './lib/${design.kind}/${file}.svelte'`]
    if (preset && !own) lines.push(`import { ${swap.from} } from './lib/skins'`)
    return `${lines.join('\n')}\n\n<${file} ${bind}${given ? ` ${given}` : ''} />`
  })
  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      copied = 'Copied'
    } catch {
      copied = 'Copying was blocked'
    }
    setTimeout(() => (copied = ''), 2000)
  }
</script>

<section>
  <h2>Make it yours</h2>
  {#if swap.own}
    <p>Any emoji or picture can be the {swap.what}. Pictures stay in this browser.</p>
    <div class="row">
      <label class="emoji">
        Emoji
        <input type="text" value={look.key === OWN ? (look.art ?? '') : ''} placeholder="🥝" autocomplete="off" oninput={(e) => {
          emoji(e.currentTarget.value)
          e.currentTarget.value = app.looks[design.id]?.art ?? ''
        }} />
      </label>
      <label class="file">
        Choose a picture
        <input type="file" accept="image/*" onchange={(e) => {
          void upload(e.currentTarget.files?.[0])
          e.currentTarget.value = ''
        }} />
      </label>
    </div>
    {#if error}<p role="alert">{error}</p>{/if}
  {:else if swap.prop === 'skin'}
    <p>Colours, top, pattern and base are plain settings: copy one from <code>skins/{swap.from}.ts</code> and change it.</p>
  {:else}
    <p>Pass your own list as <code>{swap.prop}</code>. The ready-made ones in <code>skins/sets.ts</code> show the shape.</p>
  {/if}
  {#if isDial}
    <div class="tune">
      {#each places as [k, name]}
        <label>{name}<input type="range" min={k === 'r' ? 50 : 60} max={k === 'r' ? 130 : 240} value={dial.dial![k]} oninput={(e) => tune({ dial: { ...dial.dial!, [k]: e.currentTarget.valueAsNumber } })} /></label>
      {/each}
      <div class="row">
        {#each colours as [k, name]}<label class="colour"><input type="color" value={hex(dial[k])} oninput={(e) => tune({ [k]: e.currentTarget.value })} />{name}</label>{/each}
      </div>
      {#if look.tune}<button class="undo" onclick={() => (app.looks[design.id] = { ...look, tune: undefined })}>Undo dial changes</button>{/if}
    </div>
  {/if}
  <pre><code>{code}</code></pre>
  <button class="big" onclick={copy}>{copied || 'Copy code'}</button>
</section>

<style>
  h2 {
    margin: 22px 0 4px;
    font-size: 17px;
  }
  p {
    margin: 0 0 10px;
    max-width: 60ch;
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px 18px;
  }
  label {
    font-weight: 600;
  }
  .emoji {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .emoji input {
    width: 64px;
    height: 48px;
    font-size: 26px;
    text-align: center;
    color: inherit;
    background: var(--page);
    border: 2px solid var(--tk-ink);
    border-radius: 12px;
  }
  .emoji input::placeholder {
    opacity: 0.35;
  }
  .file {
    position: relative;
    display: grid;
    place-items: center;
    min-height: 48px;
    padding: 0 20px;
    border-radius: 24px;
    box-shadow: inset 0 0 0 2px var(--tk-ink);
    cursor: pointer;
  }
  .file input {
    position: absolute;
    inset: 0;
    opacity: 0;
    cursor: pointer;
  }
  .file:focus-within {
    outline: 3px solid currentColor;
    outline-offset: 2px;
  }
  .tune {
    display: grid;
    gap: 8px;
    max-width: 420px;
    margin-top: 14px;
  }
  .tune > label {
    display: grid;
    grid-template-columns: 64px 1fr;
    align-items: center;
    min-height: 32px;
  }
  .tune input[type='range'] {
    width: 100%;
    accent-color: var(--tk-accent);
  }
  .colour {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .colour input {
    width: 40px;
    height: 40px;
    padding: 0;
    border: 2px solid var(--tk-ink);
    border-radius: 10px;
    background: none;
    cursor: pointer;
  }
  .undo {
    justify-self: start;
    min-height: 44px;
    padding: 0;
    text-decoration: underline;
    text-underline-offset: 4px;
  }
  pre {
    margin: 14px 0 10px;
    padding: 12px 14px;
    border-radius: 10px;
    background: var(--stage);
    font-size: 14px;
    line-height: 1.5;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
</style>
