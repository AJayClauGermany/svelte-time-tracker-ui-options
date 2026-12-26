import type { Art, Shape } from '../core/art'

/** Something that gets shorter from the top: a candle, a pencil, an ice lolly. */
export interface ColumnSkin {
  name?: string
  /** Main colour, and the darker strip down the right side. */
  fill: string
  shade: string
  /** Sits on top and rides down with it. Drawn in a box 76 wide and 44 high, bottom edge on the column. */
  tip?: Art
  /** Shown above the tip while it runs, in the same box. Default is a flame. `null` for none. */
  lit?: Art | null
  /** Repeats up the column every five minutes, in a box 76 wide and 16 high. */
  band?: Shape[]
  /** What it stands on, in a box 124 wide and 24 high. */
  base?: Art
  /** Rounded top corners. */
  round?: number
  sky: string
  ink: string
  /** Glow behind the flame while it runs. */
  glow?: string
  /** What to call starting, stopping and the end. */
  words?: { start: string; stop: string; done: string }
}

const tip = (...shapes: Shape[]) => ({ box: [76, 44] as [number, number], shapes })
const base = (...shapes: Shape[]) => ({ box: [124, 24] as [number, number], shapes })

export const columns = {
  candle: {
    name: 'Candle',
    fill: '#f7ead2', shade: '#dcc7a4', round: 8,
    tip: tip({ d: 'M38 44L39 31', stroke: '#4b3b32', width: 3 }),
    base: base({ d: 'M6 0H118A6 6 0 0 1 118 12H6A6 6 0 0 1 6 0Z', fill: '#c08a3e' }),
    sky: '#1a1424', ink: '#fff', glow: '#ff9d3c',
    words: { start: 'tap to light', stop: 'tap to blow out', done: 'burnt down' },
  },
  pencil: {
    name: 'Pencil',
    fill: '#ffc527', shade: '#e39c12',
    tip: tip({ d: 'M0 44L32 6H44L76 44C68 38 60 38 50 44 42 38 34 38 26 44 18 38 8 38 0 44Z', fill: '#f3d3a2' }, { d: 'M29.5 9L38 0 46.5 9C42 14 34 14 29.5 9Z', fill: '#26272c' }),
    lit: null,
    band: [{ d: 'M25 -1V17', stroke: '#e39c12', width: 2 }],
    base: base({ d: 'M24 0H100V10H24Z', fill: '#b8bec9' }, { d: 'M24 10H100V18A6 6 0 0 1 94 24H30A6 6 0 0 1 24 18Z', fill: '#f07f8d' }),
    sky: '#e4efe6', ink: '#1d2a22',
    words: { start: 'tap to write', stop: 'tap to stop', done: 'down to the stub' },
  },
  lolly: {
    name: 'Ice lolly',
    fill: '#ff6f91', shade: '#e44c74', round: 30,
    lit: null,
    band: [{ d: 'M24 1V15M50 1V15', stroke: '#ff9db4', width: 6 }],
    base: base({ d: 'M50 0H74V18A6 6 0 0 1 68 24H56A6 6 0 0 1 50 18Z', fill: '#e3b77d' }),
    sky: '#cfeefb', ink: '#10303d',
    words: { start: 'tap to let it melt', stop: 'tap to freeze', done: 'all gone' },
  },
  pancakes: {
    name: 'Pancakes',
    fill: '#e8a85a', shade: '#d28c3c', round: 7,
    tip: tip({ d: 'M4 47C6 40 70 40 72 47 74 52 66 52 64 58 62 64 56 62 56 54H24C24 68 14 68 14 56 8 54 2 52 4 47Z', fill: '#a9541a' }, { d: 'M26 34L44 30 54 36 36 42Z', fill: '#ffe66b' }, { d: 'M26 34V39L36 47V42ZM36 42V47L54 41V36Z', fill: '#f0c93a' }),
    lit: null,
    band: [{ d: 'M-1 0H77', stroke: '#8d4f1d', width: 3.5 }],
    base: base({ d: 'M0 0H124C120 10 104 14 96 14H28C20 14 4 10 0 0Z', fill: '#ffffff' }),
    sky: '#2f7f86', ink: '#fff',
    words: { start: 'tap to dig in', stop: 'tap to pause', done: 'all eaten' },
  },
} satisfies Record<string, ColumnSkin>
