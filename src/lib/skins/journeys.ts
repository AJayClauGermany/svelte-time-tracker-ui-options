import { oval, type Art, type Shape } from '../core/art'

/** Someone on their way somewhere. Drawn 320 wide and 200 high. */
export interface JourneySkin {
  name?: string
  /** The way, from an hour out to arrival, as path data. */
  path: string
  mover: Art
  /** Size of the traveller. Default 54. */
  size?: number
  goal: Art
  goalSize?: number
  /** Point the traveller along the way. The drawing should face right. */
  turn?: boolean
  /** Stand both on the way instead of centring them on it. */
  stand?: boolean
  sky: string
  ink: string
  trail?: string
  /** Scenery behind everything. */
  back?: Shape[]
}

const stars = [[26, 30], [66, 62], [120, 26], [170, 70], [214, 30], [292, 130], [250, 176], [150, 180], [30, 110], [96, 128]]

export const journeys = {
  rocket: {
    name: 'Rocket to the moon',
    path: 'M30 172C60 60 130 210 176 118 196 78 220 62 262 54',
    mover: {
      box: 60,
      shapes: [
        { d: 'M14 22L2 30 14 38C10 34 10 26 14 22Z', fill: '#ffb12b' },
        { d: 'M18 20L10 8 28 18ZM18 40L10 52 28 42Z', fill: '#e8402a' },
        { d: 'M12 20C28 12 46 16 58 30 46 44 28 48 12 40 16 34 16 26 12 20Z', fill: '#f4f3ef' },
        { d: 'M46 19C51 22 55 26 58 30 55 34 51 38 46 41 48 34 48 26 46 19Z', fill: '#e8402a' },
        { d: oval(34, 30, 6), fill: '#5cc0ea', stroke: '#2b3a5e', width: 2.5 },
      ],
    },
    turn: true,
    goal: { shapes: [{ d: oval(50, 50, 46), fill: '#f3ecd2' }, { d: oval(34, 36, 10) + oval(66, 58, 13) + oval(38, 72, 7) + oval(64, 26, 5), fill: '#dccfa3' }] },
    goalSize: 66,
    sky: '#141a3c', ink: '#fff', trail: '#ffb12b',
    back: [{ d: stars.map(([x, y], i) => oval(x, y, 1 + (i % 3) * 0.5)).join(''), fill: '#fff' }],
  },
  snail: {
    name: 'Snail to the lettuce',
    path: 'M34 170H262',
    stand: true,
    mover: {
      box: 60,
      shapes: [
        { d: 'M2 54C10 42 24 46 36 46 44 46 44 30 50 28 58 28 58 40 55 46 52 53 46 55 40 55H4Z', fill: '#e6b98a' },
        { d: 'M51 29L48 16M55 30L58 18', stroke: '#e6b98a', width: 3 },
        { d: oval(48, 15, 2.6) + oval(58.5, 17, 2.6), fill: '#3a2418' },
        { d: oval(22, 31, 18), fill: '#b5623a' },
        { d: 'M22 31C22 26 29 26 29 32 29 40 15 40 15 30 15 18 34 18 35 32', stroke: '#7e3d20', width: 3.5 },
      ],
    },
    goal: {
      shapes: [
        { d: 'M50 92C20 94 4 76 10 58 4 40 20 26 34 28 40 12 62 12 68 28 84 26 96 42 90 58 96 78 78 94 50 92Z', fill: '#6fb53c' },
        { d: 'M50 88C32 88 20 74 26 60 24 46 38 40 50 48 62 40 78 46 74 60 80 76 66 88 50 88Z', fill: '#a4d65e' },
        { d: 'M50 86V56M50 72L38 62M50 72L62 62', stroke: '#e8f5bf', width: 4 },
      ],
    },
    goalSize: 60,
    sky: '#d6f0fb', ink: '#17320f', trail: '#ffffff',
    back: [{ d: 'M0 172H320V200H0Z', fill: '#7a5230' }, { d: 'M0 168H320V178H0Z', fill: '#58923a' }, { d: oval(70, 46, 26, 11) + oval(92, 38, 20, 12) + oval(200, 60, 24, 9) + oval(182, 54, 16, 9), fill: '#fff' }],
  },
  bee: {
    name: 'Bee to the flower',
    path: 'M30 60C70 10 96 40 84 74S40 118 92 138 156 60 188 62 212 122 252 112',
    mover: {
      box: 60,
      shapes: [
        { d: 'M24 28C14 10 24 2 32 8 38 14 34 24 30 28ZM34 28C34 12 46 6 50 14 52 22 42 28 36 30Z', fill: '#ffffff', stroke: '#9fc6d8', width: 1.5 },
        { d: oval(30, 38, 22, 14), fill: '#ffc727' },
        { d: 'M22 26V50M32 25V51', stroke: '#2a1c08', width: 5 },
        { d: 'M8 38L1 38', stroke: '#2a1c08', width: 3 },
        { d: oval(46, 35, 2.6), fill: '#2a1c08' },
      ],
    },
    size: 46,
    goal: {
      shapes: [
        { d: 'M50 56V160', stroke: '#3f8f3a', width: 6 },
        { d: [0, 60, 120, 180, 240, 300].map((a) => oval(50 + 27 * Math.cos((a * Math.PI) / 180), 50 + 27 * Math.sin((a * Math.PI) / 180), 20)).join(''), fill: '#ff6f91' },
        { d: oval(50, 50, 16), fill: '#ffd23f' },
      ],
    },
    goalSize: 64,
    sky: '#e7f6d8', ink: '#22380f', trail: '#c99a12',
    back: [{ d: 'M0 176C60 162 120 178 180 170S280 164 320 172V200H0Z', fill: '#86c25a' }],
  },
} satisfies Record<string, JourneySkin>
