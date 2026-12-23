# Svelte time control options

A gallery of 44 working controls for setting and showing time, to find out which ones people understand and which they don't. Svelte 5, static site, no backend.

| Section | Controls | Value |
| --- | --- | --- |
| Time of day | 16 | `bind:value`, minutes since midnight |
| Duration | 10 | `bind:value`, seconds |
| Countdown | 6 | `timer={new CountdownTimer(600)}` |
| Stopwatch | 6 | `timer={new StopwatchTimer()}` |
| Range | 6 | `bind:start` and `bind:end`, minutes since midnight |

## Trying them out

- Controls in a section share one value, so changing one shows how all the others draw it.
- **Test it** opens one control. There you can shrink it to phone, widget or watch size, and time yourself reaching a random target.
- **Works / Maybe / Doesn't** and your times are collected under **Results**, which copies out as text. They stay in your browser.
- Countdowns and stopwatches can run at 10× or 60×.

## Run it

```bash
npm install
```

```bash
npm run dev
```

`npm run check`, `npm test` and `npm run build` are what CI runs. A push to `main` deploys `dist/` to GitHub Pages; the repository's Pages source has to be "GitHub Actions".

## Using a control elsewhere

Copy `src/lib/core/` and the component you want, and install `svelte-detent` or `svelte-time` if it imports them.

```svelte
<script>
  import './lib/core/tokens.css'
  import SunArc from './lib/time/SunArc.svelte'

  let minutes = $state(7 * 60 + 40)
</script>

<SunArc bind:value={minutes} hour12={false} />
```

Colours come from five CSS variables in `tokens.css` (`--tk-ink`, `--tk-surface`, `--tk-accent`, `--tk-on-accent`, `--tk-soft`), so set those on a parent to match your app. A few controls size their text from the container; give the parent `container-type: inline-size`.

What is in `core/`:

- `gestures.ts`: `drag`, `holdRepeat` and `slider` (role, value text and keys)
- `feedback.svelte.ts`: clicks and vibration. Up is higher, down is lower, crossing an hour is fuller, and an end stop is a thud
- `timers.svelte.ts`: countdown and stopwatch that several views can share
- `time.ts`: formatting, parsing and circular maths, with tests

## What the two libraries do here

[svelte-detent](https://github.com/orefalo/svelte-detent) drives the wheels (`WheelTime`, `WheelDuration`, `RangeWheels`, `LengthFinish`), the minute ribbon (`DayRibbon`, through its headless API) and rolling text.

[svelte-time](https://github.com/metonym/svelte-time) gives the live clock and relative time (`NudgeBar`, `LengthFinish`, `ForgotToStart`), `Duration` (`Keypad`) and `TimeRange` (`RangeWheels`). Its `Countdown` and `Stopwatch` components format a running time but can't be set by hand, corrected afterwards or show parts of a second, so this project has its own timers for those.

## Known limits

- iPhones have no web vibration, so feedback there is sound and movement only.
- `WordClock` and the text parser in `SmartText` are English only.
