import type { Art } from '../core/art'
import { marks } from './marks'

/** A length of time your users already count in. */
export interface Unit {
  name: string
  plural?: string
  /** Seconds one takes. */
  s: number
  art: Art
}
/** A fixed point in someone's day. */
export interface Moment {
  name: string
  /** Minutes since midnight. */
  at: number
  art: Art
}
/** Something done before, with how long it took each time, in seconds. */
export interface Habit {
  name: string
  took: number[]
}

export const units = {
  focus: [
    { name: 'pomodoro', s: 1500, art: marks.tomato },
    { name: 'coffee break', s: 600, art: marks.cup },
    { name: 'quick task', plural: 'quick tasks', s: 300, art: marks.star },
  ],
  home: [
    { name: 'song', s: 210, art: '🎵' },
    { name: 'episode', s: 1320, art: '📺' },
    { name: 'wash cycle', s: 2700, art: '🧺' },
    { name: 'film', s: 6600, art: '🍿' },
  ],
  dog: [
    { name: 'throw of the ball', plural: 'throws of the ball', s: 60, art: '🎾' },
    { name: 'round the block', plural: 'times round the block', s: 900, art: marks.paw },
    { name: 'trip to the park', plural: 'trips to the park', s: 2700, art: '🌳' },
  ],
} satisfies Record<string, Unit[]>

export const moments = {
  day: [
    { name: 'breakfast', at: 450, art: '🥐' },
    { name: 'lunch', at: 750, art: '🥪' },
    { name: 'tea', at: 960, art: marks.cup },
    { name: 'dinner', at: 1140, art: '🍝' },
    { name: 'bedtime', at: 1350, art: '🌙' },
  ],
  school: [
    { name: 'the bus', at: 465, art: '🚌' },
    { name: 'first bell', at: 510, art: '🔔' },
    { name: 'break', at: 630, art: marks.apple },
    { name: 'lunch', at: 735, art: '🥪' },
    { name: 'home time', at: 915, art: '🏠' },
  ],
  farm: [
    { name: 'cockcrow', at: 330, art: '🐓' },
    { name: 'milking', at: 390, art: '🐄' },
    { name: 'market', at: 600, art: '🧺' },
    { name: 'evening feed', at: 1050, art: '🌾' },
    { name: 'lock-up', at: 1290, art: '🔒' },
  ],
} satisfies Record<string, Moment[]>

export const habits = {
  work: [
    { name: 'Stand-up', took: [780, 900, 960, 840, 1200, 900] },
    { name: 'Review', took: [1500, 2400, 1800, 2100, 3300, 1920] },
    { name: 'Workshop', took: [5400, 6900, 6000, 5100] },
    { name: 'Email', took: [600, 1500, 1020, 2400, 1200, 900, 1140] },
  ],
  gym: [
    { name: 'Warm-up', took: [480, 600, 540, 660] },
    { name: 'Weights', took: [2700, 3000, 3600, 2820, 3180] },
    { name: 'Run', took: [1500, 1860, 1740, 2400, 1680] },
    { name: 'Swim', took: [2400, 3000, 2700] },
  ],
} satisfies Record<string, Habit[]>
