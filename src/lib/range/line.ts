import { cueChange } from '../core/feedback.svelte'
import { drag } from '../core/gestures'
import { clamp, mod, span } from '../core/time'

export type Held = 'start' | 'end' | 'both' | null

/**
 * Drag a range that lies along a line from midnight to midnight: either end, or the middle to move all of it.
 * Pressing outside brings the nearer end to the finger. Ranges may run past midnight.
 */
export function dayLine(o: {
  /** Where midnight is, and how wide the day is, in the units of the SVG. */
  x: number
  width: number
  step: number
  get: () => { start: number; end: number }
  set: (start: number, end: number) => void
  hold?: (h: Held) => void
  /** How close to an end counts as grabbing it. */
  reach?: number
}) {
  const X = (m: number) => o.x + (m / 1440) * o.width
  let held: Held = null
  let s0 = 0
  let e0 = 0
  return drag({
    start: (p) => {
      const { start, end } = o.get()
      const [a, b] = [X(start), X(end)]
      const [da, db] = [Math.abs(p.x - a), Math.abs(p.x - b)]
      const inside = b < a ? p.x > a || p.x < b : p.x > a && p.x < b
      // On a short range the ends give way, so the middle can still be held.
      const reach = inside ? Math.min(o.reach ?? 24, (span(start, end) / 1440) * o.width * 0.3) : (o.reach ?? 24)
      s0 = start
      e0 = end
      if (Math.min(da, db) <= reach) held = da < db || (da === db && p.x < a) ? 'start' : 'end'
      else if (inside) held = 'both'
      else {
        held = da < db ? 'start' : 'end'
        const m = clamp(((p.x - o.x) / o.width) * 1440, 0, 1439)
        if (held === 'start') s0 = m
        else e0 = m
      }
      o.hold?.(held)
    },
    move: (p) => {
      const { start, end } = o.get()
      const by = (p.dx / o.width) * 1440
      const wraps = end < start
      if (held === 'both') {
        const s = Math.round((s0 + by) / o.step) * o.step
        o.set(s, s + span(s0, e0))
      } else if (held === 'start') o.set(clamp(s0 + by, 0, wraps ? 1439 : end - o.step), end)
      else o.set(start, clamp(e0 + by, wraps ? 0 : start + o.step, 1439))
    },
    end: () => {
      held = null
      o.hold?.(null)
    },
  })
}

/** Snap both ends, and click if either moved. Returns null when nothing changed. */
export function settle(now: { start: number; end: number }, start: number, end: number, step: number) {
  const s = mod(Math.round(start / step) * step, 1440)
  const e = mod(Math.round(end / step) * step, 1440)
  if (s === now.start && e === now.end) return null
  if (s !== now.start) cueChange(now.start, s)
  else cueChange(now.end, e)
  return { start: s, end: e }
}
