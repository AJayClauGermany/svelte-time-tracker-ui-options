import { oval, type Art, type Shape } from '../core/art'

/** Something long. The ends are fixed drawings and the middle stretches between them. */
export interface StretchSkin {
  name?: string
  /** 80 × 100. The body joins at its right edge. */
  tail?: Art
  /** 80 × 100. The body joins at its left edge. */
  head: Art
  /** Colours of the body, its underside and the mark at every hour. */
  body: string
  belly?: string
  stripe?: string
  /** Where the body runs, in the same 100 high box. */
  top: number
  bottom: number
}

const part = (...shapes: Shape[]) => ({ box: [80, 100] as [number, number], shapes })

export const stretchers = {
  cat: {
    name: 'Long cat',
    body: '#f0a04b', belly: '#ffd9ab', stripe: '#c9742a', top: 40, bottom: 78,
    tail: part(
      { d: 'M56 52C30 50 34 14 12 14', stroke: '#f0a04b', width: 11 },
      { d: 'M18 15L12 14', stroke: '#c9742a', width: 11 },
      { d: 'M80 40H64C52 40 46 48 46 60V94H60V78H80Z', fill: '#f0a04b' },
      { d: 'M66 74H78V94H66Z', fill: '#d98a38' },
      { d: 'M45 92H61', stroke: '#ffd9ab', width: 6 },
    ),
    head: part(
      { d: 'M0 40H26V94H12V78H0Z', fill: '#f0a04b' },
      { d: 'M-8 74H4V94H-8Z', fill: '#d98a38' },
      { d: 'M11 92H27', stroke: '#ffd9ab', width: 6 },
      { d: 'M14 30L14 4 32 14C38 12 48 12 54 14L72 4V30C76 50 64 62 43 62S10 50 14 30Z', fill: '#f0a04b' },
      { d: 'M36 14L38 24M43 13V25M50 14L48 24', stroke: '#c9742a', width: 4 },
      { d: oval(31, 35, 3.6, 4.4) + oval(55, 35, 3.6, 4.4), fill: '#15161a' },
      { d: 'M43 45L39 41H47Z', fill: '#d8576b' },
      { d: 'M37 48C39 51 42 50 43 46 44 50 47 51 49 48', stroke: '#15161a', width: 2 },
    ),
  },
  dachshund: {
    name: 'Sausage dog',
    body: '#8a4b2a', belly: '#c98a55', top: 46, bottom: 78,
    tail: part(
      { d: 'M56 52C44 46 40 32 34 22', stroke: '#8a4b2a', width: 7 },
      { d: 'M80 46H66C54 46 48 54 48 64V94H62V78H80Z', fill: '#8a4b2a' },
      { d: 'M47 92H63', stroke: '#c98a55', width: 6 },
    ),
    head: part(
      { d: 'M0 46H12C14 32 20 18 34 18 48 18 52 28 62 34 74 36 78 38 77 45 76 53 62 54 50 54 40 56 34 60 32 68L28 94H14V78H0Z', fill: '#8a4b2a' },
      { d: 'M12 92H29', stroke: '#c98a55', width: 6 },
      { d: 'M56 47C64 47 72 46 77 43 76 53 62 54 50 54Z', fill: '#c98a55' },
      { d: 'M26 22C12 22 8 38 12 52 16 62 26 58 28 46Z', fill: '#5d2f18' },
      { d: oval(43, 31, 3.4), fill: '#15161a' },
      { d: oval(75, 38, 4.5), fill: '#15161a' },
    ),
  },
  caterpillar: {
    name: 'Caterpillar',
    body: '#7ec13f', belly: '#b9e27a', stripe: '#4f8f24', top: 48, bottom: 88,
    tail: part({ d: 'M80 48H72C56 48 48 58 48 68S56 88 72 88H80Z', fill: '#7ec13f' }, { d: 'M50 60L38 48', stroke: '#4f8f24', width: 5 }),
    head: part(
      { d: 'M28 34C22 22 20 14 24 6M46 32C50 20 54 14 60 10', stroke: '#4f8f24', width: 4.5 },
      { d: oval(24, 6, 5) + oval(61, 9, 5), fill: '#e2514c' },
      { d: 'M0 48H20V88H0Z', fill: '#7ec13f' },
      { d: oval(36, 60, 30), fill: '#94d351' },
      { d: oval(27, 54, 4, 5.4) + oval(49, 54, 4, 5.4), fill: '#15161a' },
      { d: 'M28 69C33 75 43 75 48 69', stroke: '#15161a', width: 3.5 },
    ),
  },
  bus: {
    name: 'Bus',
    body: '#e8402a', belly: '#a82818', stripe: '#cfeefb', top: 26, bottom: 82,
    tail: part({ d: 'M80 26H54A8 8 0 0 0 46 34V82H80Z', fill: '#e8402a' }, { d: 'M46 66H80V82H46Z', fill: '#a82818' }, { d: oval(68, 84, 11), fill: '#15161a' }, { d: oval(68, 84, 4.5), fill: '#cfd4dd' }),
    head: part({ d: 'M0 26H26A12 12 0 0 1 38 38V82H0Z', fill: '#e8402a' }, { d: 'M0 66H38V82H0Z', fill: '#a82818' }, { d: 'M16 36H28A6 6 0 0 1 34 42V58H16Z', fill: '#cfeefb' }, { d: oval(36, 70, 4), fill: '#ffe66b' }, { d: oval(14, 84, 11), fill: '#15161a' }, { d: oval(14, 84, 4.5), fill: '#cfd4dd' }),
  },
} satisfies Record<string, StretchSkin>
