# Svelte time control options

A gallery of 62 working controls for setting and showing time, to find out which ones people understand and which they don't. Svelte 5, static site, no backend.

| Section | Controls | Value |
| --- | --- | --- |
| Time of day | 19 | `bind:value`, minutes since midnight |
| Duration | 15 | `bind:value`, seconds |
| Countdown | 11 | `timer={new CountdownTimer(600)}` |
| Stopwatch | 9 | `timer={new StopwatchTimer()}` |
| Range | 8 | `bind:start` and `bind:end`, minutes since midnight |

## Trying them out

- Controls in a section share one value, so changing one shows how all the others draw it.
- **Test it** opens one control. There you can shrink it to phone, widget or watch size, and time yourself reaching a random target.
- **Make it yours** lists the 19 controls that take another look. Open one to use any emoji or picture, and copy the code for it.
- **Works / Maybe / Doesn't**, your notes and your times are collected under **Results**, which copies out as text. They stay in your browser.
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

Copy `src/lib/core/`, `src/lib/skins/` and the component you want (for a range also `range/line.ts`, for a countdown also `Transport.svelte`), and install `svelte-detent` or `svelte-time` if it imports them.

```svelte
<script>
  import './lib/core/tokens.css'
  import SunArc from './lib/time/SunArc.svelte'

  let minutes = $state(7 * 60 + 40)
</script>

<SunArc bind:value={minutes} hour12={false} />
```

## Changing how a control looks

The mechanism and the picture are separate. Pass a `skin`:

```svelte
<script>
  import KitchenTimer from './lib/countdown/KitchenTimer.svelte'
  import { dials } from './lib/skins'
</script>

<KitchenTimer skin={dials.avocado} />
<KitchenTimer skin="🐼" />
<KitchenTimer skin="/my-dog.jpg" />
<KitchenTimer skin={{ art: '/my-dog.jpg', dial: { x: 150, y: 190, r: 80 }, grip: '#c62d1b' }} />
<KitchenTimer skin={{ ...dials.apple, grip: 'var(--tk-accent)' }} />
```

Art is an emoji, the address of a picture, or `{ box, shapes }`: a list of SVG paths with colours. That last form is plain data, so it can come from JSON or a database, and its colours can be CSS variables.

| Skins | Control | What a bare emoji or picture becomes |
| --- | --- | --- |
| `dials` | `KitchenTimer` | the body behind the dial |
| `columns` | `Candle` | needs a full skin: colours, top, pattern, base |
| `fills` | `FillUp` | the colour drains out of it |
| `journeys` | `Journey` | the traveller |
| `inflatables` | `BalloonPump` | what gets blown up |
| `scenes` | `Reveal`, `Zipper`, `RotaryPhone` | the hidden picture, the lining, the middle card |
| `rounds` | `Slices`, `Turntable` | what is cut up, the record label |
| `marks` | `Treats`, `Jar`, `MinuteDots`, `Abacus`, `SunArc` | each treat, item, dot, bead, or the sun |
| `stretchers` | `LongCat` | the head |

To add one, copy an entry in `src/lib/skins/` and change it; it shows up in the gallery by itself. If paths are not enough, `KitchenTimer` takes a `body` snippet that draws anything in Svelte and gets the timer.

Some controls take content instead of a picture: `OwnUnits` (`units`), `DayMoments` (`moments`), `LastTime` (`habits`), `EggToOvernight` (`things`) and `SwitchTrack` (`tasks`).

### Colours

Colours come from five CSS variables in `tokens.css` (`--tk-ink`, `--tk-surface`, `--tk-accent`, `--tk-on-accent`, `--tk-soft`), so set those on a parent to match your app, or use a ready-made set: `<div style={themeStyle(themes.pond)}>` from `core/themes.ts`. A few controls size their text from the container; give the parent `container-type: inline-size`.

What is in `core/`:

- `gestures.ts`: `drag`, `holdRepeat` and `slider` (role, value text and keys)
- `feedback.svelte.ts`: clicks and vibration. Up is higher, down is lower, crossing an hour is fuller, and an end stop is a thud
- `timers.svelte.ts`: countdown and stopwatch that several views can share
- `art.ts` and `Draw.svelte`: what art is, and the one component that draws it
- `themes.ts`: sets of the five colours
- `time.ts`: formatting, parsing and circular maths, with tests

## What the two libraries do here

[svelte-detent](https://github.com/orefalo/svelte-detent) drives the wheels (`WheelTime`, `WheelDuration`, `RangeWheels`, `LengthFinish`), the minute ribbon (`DayRibbon`, through its headless API) and rolling text.

[svelte-time](https://github.com/metonym/svelte-time) gives the live clock and relative time (`NudgeBar`, `LengthFinish`, `ForgotToStart`), `Duration` (`Keypad`) and `TimeRange` (`RangeWheels`). Its `Countdown` and `Stopwatch` components format a running time but can't be set by hand, corrected afterwards or show parts of a second, so this project has its own timers for those.

## Known limits

- iPhones have no web vibration, so feedback there is sound and movement only.
- `WordClock` and the parsers behind `SmartText` and `SayTime` are English only.
- `SayTime` needs the browser's speech recognition (Chrome, Edge, Safari), which may send the sound to the browser's maker.
- Emoji look different on each system. Use a picture or a drawing where that matters.
