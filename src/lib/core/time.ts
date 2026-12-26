/**
 * Plain time maths, with no Svelte in it.
 *
 * Units used across the library:
 * - a time of day is minutes since midnight, 0–1439
 * - a duration is whole seconds
 */
export const DAY = 1440

export const mod = (n: number, m: number) => ((n % m) + m) % m
export const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))
export const snap = (n: number, step: number) => Math.round(n / step) * step
export const pad = (n: number) => String(n).padStart(2, '0')

/** Shortest signed turn from one angle to another, in degrees. */
export const turn = (from: number, to: number) => mod(to - from + 180, 360) - 180

/** Point on a circle. 0° is 12 o'clock, clockwise. */
export const polar = (cx: number, cy: number, r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) }
}

/** SVG path for an arc from one angle clockwise to another. */
export function arc(cx: number, cy: number, r: number, from: number, to: number) {
  const sweep = clamp(to - from, 0, 359.99)
  const a = polar(cx, cy, r, from)
  const b = polar(cx, cy, r, from + sweep)
  return `M${a.x} ${a.y}A${r} ${r} 0 ${sweep > 180 ? 1 : 0} 1 ${b.x} ${b.y}`
}

/** Same, closed through the centre. */
export function wedge(cx: number, cy: number, r: number, from: number, to: number) {
  return sweepIsEmpty(from, to) ? '' : `${arc(cx, cy, r, from, to)}L${cx} ${cy}Z`
}
const sweepIsEmpty = (a: number, b: number) => b - a < 0.01

export function clockParts(min: number, hour12 = true) {
  const m = mod(Math.round(min), DAY)
  const h24 = Math.floor(m / 60)
  return {
    h24,
    h: hour12 ? h24 % 12 || 12 : h24,
    m: m % 60,
    pm: h24 >= 12,
    suffix: hour12 ? (h24 >= 12 ? 'PM' : 'AM') : '',
  }
}

/** "7:05 PM" or "19:05". */
export function clock(min: number, hour12 = true) {
  const p = clockParts(min, hour12)
  return hour12 ? `${p.h}:${pad(p.m)} ${p.suffix}` : `${pad(p.h)}:${pad(p.m)}`
}

/** "1:05:09", "25:00". */
export function hms(sec: number) {
  const s = Math.max(0, Math.round(sec))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  return h ? `${h}:${pad(m)}:${pad(s % 60)}` : `${m}:${pad(s % 60)}`
}

/** "1 h 5 min", "45 s". Zero parts are dropped. */
export function human(sec: number) {
  const s = Math.abs(Math.round(sec))
  const parts = [
    [Math.floor(s / 3600), 'h'],
    [Math.floor((s % 3600) / 60), 'min'],
    [s % 60, 's'],
  ] as const
  return parts.filter(([n]) => n).map(([n, u]) => `${n} ${u}`).join(' ') || '0 min'
}

/** "25m", "1h 05m", "45s": for inside a control, where there is no room for words. */
export function brief(sec: number) {
  const s = Math.max(0, Math.round(sec))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  if (h) return `${h}h ${pad(m)}m`
  if (!m && s) return `${s}s`
  return s % 60 ? `${m}m ${pad(s % 60)}s` : `${m}m`
}

/** Signed change, for "+25 min" chips. */
export const delta = (sec: number) => (sec === 0 ? 'no change' : `${sec > 0 ? '+' : '−'}${human(sec)}`)

/** Minutes from start to end, going past midnight when end is earlier. Equal ends mean zero. */
export const span = (start: number, end: number) => mod(end - start, DAY)

export const nowMinutes = (d = new Date()) => d.getHours() * 60 + d.getMinutes()

const WORDS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, twenty: 20, thirty: 30, quarter: 15, half: 30, 'twenty five': 25,
}
const num = (s: string) => (/^\d+$/.test(s) ? Number(s) : (WORDS[s.replace('-', ' ')] ?? NaN))

/**
 * Read a time the way people write it. Returns minutes since midnight, or null.
 *
 * "7:30p", "1930", "noon", "half past 7", "quarter to 9", "+45", "in 20 min", "-1h".
 * A bare hour with no am/pm keeps the half of the day `current` is in.
 */
export function parseTime(text: string, current = 0, now = nowMinutes()): number | null {
  let s = text.trim().toLowerCase().replace(/\s+/g, ' ').replace(/o'?clock/, '').replace(/−/g, '-').trim()
  if (!s) return null
  if (s === 'now') return now
  if (/^(noon|midday)$/.test(s)) return 720
  if (s === 'midnight') return 0

  const rel = s.match(/^(\+|-|in )\s*(?:(\d+)\s*h(?:ours?|rs?)?)?\s*(?:(\d+)\s*(?:m(?:in(?:ute)?s?)?)?)?$/)
  if (rel && (rel[2] || rel[3])) {
    const d = Number(rel[2] ?? 0) * 60 + Number(rel[3] ?? 0)
    return mod((rel[1] === 'in ' ? now : current) + (rel[1] === '-' ? -d : d), DAY)
  }

  let half: 'a' | 'p' | null = null
  const ap = s.match(/\s*(a|p)\.?(m\.?)?$/)
  if (ap && /\d|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve/.test(s)) {
    half = ap[1] as 'a' | 'p'
    s = s.slice(0, ap.index).trim()
  }

  let h: number
  let m = 0
  let shift = 0
  const phrase = s.match(/^(.+?)(?: minutes?)? (past|after|to|before|till) (.+)$/)
  if (phrase) {
    const by = num(phrase[1].replace(/^a /, ''))
    h = num(phrase[3])
    if (Number.isNaN(by) || by > 59) return null
    shift = /past|after/.test(phrase[2]) ? by : -by
  } else {
    const halfHour = s.match(/^half (.+)$/)
    const parts = s.match(/^(\d{1,2})[:. h](\d{2})$/) ?? s.match(/^(\d{1,2})(\d{2})$/)
    if (halfHour) {
      h = num(halfHour[1])
      m = 30
    } else if (parts) {
      h = Number(parts[1])
      m = Number(parts[2])
    } else h = num(s)
  }
  if (Number.isNaN(h) || h > 23 || m > 59) return null
  if (half) {
    if (h > 12 || h === 0) return null
    h = (h % 12) + (half === 'p' ? 12 : 0)
  } else if (h >= 1 && h <= 12 && !/^0\d/.test(s)) {
    h = (h % 12) + (current >= 720 ? 12 : 0)
  }
  return mod(h * 60 + m + shift, DAY)
}

/**
 * Read a time out of a spoken sentence: "set it to half past seven", "in twenty minutes", "seven forty five p.m."
 * Speech arrives with extra words around the time and with numbers as words or digits.
 */
export function parseSpoken(text: string, current = 0, now = nowMinutes()): number | null {
  const tens: Record<string, number> = { twenty: 20, thirty: 30, forty: 40, fifty: 50 }
  const s = text
    .toLowerCase()
    .replace(/[,!?]|\.$/g, ' ')
    .replace(/\b(a|p)\.? ?m\b\.?/g, '$1m')
    .replace(/\bin the morning\b/, 'am')
    .replace(/\b(in the (afternoon|evening)|at night|tonight)\b/, 'pm')
    .replace(/\b(please|set|make|change|it|the|time|to be|about|around|at|for|okay|ok)\b/g, ' ')
    .replace(/\ban? hour\b/g, '1 hour')
    .replace(/\bhalf 1 hour\b/g, '30 minutes')
    .replace(/\b(twenty|thirty|forty|fifty)[ -](one|two|three|four|five|six|seven|eight|nine)\b/g, (_, t, u) => String(tens[t] + WORDS[u]))
    .replace(/\b(twenty|thirty|forty|fifty)\b/g, (t) => String(tens[t]))
    .replace(/\b(thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen)\b/g, (t) => String(13 + ['thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'].indexOf(t)))
    .replace(/\boh (\w+)\b/g, (_, u) => `0${WORDS[u] ?? u}`)
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^to /, '')
  const later = s.match(/^(.+?) (later|from now|earlier)$/)
  if (later) return parseTime(`${later[2] === 'from now' ? 'in ' : later[2] === 'later' ? '+' : '-'}${digits(later[1])}`, current, now)
  if (s.startsWith('in ')) return parseTime(digits(s), current, now)
  // "seven 45" is an hour and minutes; "20 to nine" is not.
  const pair = digits(s).match(/^(\d{1,2}) (\d{2})( ?[ap]m)?$/)
  return parseTime(pair ? `${pair[1]}:${pair[2]}${pair[3] ?? ''}` : s, current, now)
}
const digits = (s: string) =>
  s.replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/g, (w) => String(WORDS[w])).replace(/\band\b/g, ' ').replace(/\s+/g, ' ')
