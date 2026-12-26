import { CountdownTimer, StopwatchTimer, clock, delta, feedback, hms, human, span } from '../lib'
import { themes, themeStyle } from '../lib'
import type { DialSkin } from '../lib'
import type { Design, Kind } from './catalog'

export type Verdict = 'works' | 'maybe' | 'no'
/** What a control is dressed in: a ready-made look by name, or something of the visitor's own. */
export interface Look {
  key: string
  /** An emoji. Pictures are kept apart, in `pictures`. */
  art?: string
  /** Changes to the dial, for the kitchen timer. */
  tune?: Omit<DialSkin, 'art' | 'over' | 'name' | 'faceArt'>
}
export const OWN = 'own'

interface Saved {
  looks: Record<string, Look>
  notes: Record<string, string>
  theme: string
  verdicts: Record<string, Verdict>
  trials: Record<string, number[]>
  hour12: boolean
  sound: boolean
  haptics: boolean
}

const KEY = 'time-controls'
const PICTURES = 'time-controls-pictures'
function load<T extends object = Partial<Saved>>(key = KEY): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? '{}')
  } catch {
    return {} as T
  }
}
const saved = load()

class App {
  time = $state(7 * 60 + 40)
  duration = $state(25 * 60)
  start = $state(9 * 60)
  end = $state(17 * 60 + 30)
  countdown = new CountdownTimer(10 * 60)
  stopwatch = new StopwatchTimer(754, [231, 428, 640])

  hour12 = $state(saved.hour12 ?? /^h1/.test(new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hourCycle ?? ''))
  verdicts = $state<Record<string, Verdict>>(saved.verdicts ?? {})
  /** Seconds taken in each finished trial, per design. */
  trials = $state<Record<string, number[]>>(saved.trials ?? {})
  rate = $state(1)
  looks = $state<Record<string, Look>>(saved.looks ?? {})
  /** Uploaded pictures as data URLs, per design. */
  pictures = $state<Record<string, string>>(load(PICTURES))
  notes = $state<Record<string, string>>(saved.notes ?? {})
  theme = $state(saved.theme ?? '')

  /** Props that dress a design the way it was left. */
  dress(design: Design): Record<string, unknown> {
    const swap = design.swap
    const look = this.looks[design.id]
    if (!swap || !look) return {}
    const own = look.key === OWN ? (this.pictures[design.id] ?? look.art) : undefined
    const base = own ?? swap.options[look.key]
    if (base === undefined) return {}
    if (!look.tune) return { [swap.prop]: base }
    return { [swap.prop]: own ? { art: own, ...look.tune } : { ...(base as object), ...look.tune } }
  }
  /** Style for a stage, when a set of colours is chosen. */
  get colours() {
    const t = themes[this.theme as keyof typeof themes]
    return t ? `${themeStyle(t)};--stage:${t.ground}` : ''
  }

  setRate(r: number) {
    this.rate = this.countdown.rate = this.stopwatch.rate = r
  }

  /** The shared value of a kind as one number, for measuring change. */
  amount(kind: Kind) {
    if (kind === 'time') return this.time
    if (kind === 'duration') return this.duration
    if (kind === 'countdown') return this.countdown.duration
    if (kind === 'stopwatch') return this.stopwatch.elapsed
    return this.start * 10000 + this.end
  }
  text(kind: Kind) {
    if (kind === 'time') return clock(this.time, this.hour12)
    if (kind === 'duration') return human(this.duration)
    if (kind === 'countdown') return hms(Math.ceil(this.countdown.remaining))
    if (kind === 'stopwatch') return hms(Math.floor(this.stopwatch.elapsed))
    return `${clock(this.start, this.hour12)} – ${clock(this.end, this.hour12)}`
  }
  /** What changed since an earlier amount, in words. */
  change(kind: Kind, from: number) {
    const to = this.amount(kind)
    if (kind === 'range') {
      const [s0, e0] = [Math.floor(from / 10000), from % 10000]
      const longer = span(this.start, this.end) - span(s0, e0)
      if (longer) return `${delta(longer * 60)} long`
      return to === from ? '' : 'moved, same length'
    }
    if (kind === 'stopwatch') return ''
    let by = to - from
    // Across midnight, take the short way round.
    if (kind === 'time') by = (((by % 1440) + 2160) % 1440) - 720
    return by ? delta(by * (kind === 'time' ? 60 : 1)) : ''
  }
}

export const app = new App()
feedback.sound = saved.sound ?? true
feedback.haptics = saved.haptics ?? true

/** Keep choices for the next visit. Call once from a component. */
export function remember() {
  $effect(() => {
    const data: Saved = {
      looks: app.looks, notes: app.notes, theme: app.theme, verdicts: app.verdicts, trials: app.trials, hour12: app.hour12, sound: feedback.sound, haptics: feedback.haptics,
    }
    try {
      localStorage.setItem(KEY, JSON.stringify(data))
    } catch {
      // Private windows can refuse storage; the gallery works without it.
    }
  })
  // Kept apart, so that a picture too big to save can't take the verdicts down with it.
  $effect(() => {
    const pictures = JSON.stringify(app.pictures)
    try {
      localStorage.setItem(PICTURES, pictures)
    } catch {
      // Too big or refused: the picture lasts until the page is closed.
    }
  })
}

export const median = (list: number[]) => {
  const s = list.toSorted((a, b) => a - b)
  const m = s.length >> 1
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}
