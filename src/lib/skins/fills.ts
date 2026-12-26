import { oval, type Art, type Shape } from '../core/art'

/** Something that fills up and runs out. Drawn in a 200 × 200 square. */
export interface FillSkin {
  name?: string
  /** Set this instead of `cavity` to pour the colour through a picture or an emoji. */
  art?: Art
  /** Outline of the hollow part, as path data. */
  cavity?: string
  /** Highest and lowest level the filling reaches. */
  top?: number
  bottom?: number
  liquid?: string
  empty?: string
  /** Drawn behind and in front of the filling. */
  back?: Shape[]
  front?: Shape[]
  /** Rides on the surface. */
  float?: Art
  /** A solid filling, with a flat top that doesn't ripple. */
  still?: boolean
}

export const plainFill = { top: 14, bottom: 186, still: true }

export const fills = {
  coffee: {
    name: 'Coffee',
    cavity: 'M28 44H148V150C148 172 134 182 112 182H64C42 182 28 172 28 150Z', top: 54, bottom: 182,
    liquid: '#6f4326', empty: '#fffdf8',
    back: [{ d: 'M146 74H164A26 26 0 0 1 164 132H146', stroke: '#e9573f', width: 15 }],
    front: [
      { d: 'M28 44H148V150C148 172 134 182 112 182H64C42 182 28 172 28 150Z', stroke: '#e9573f', width: 11 },
      { d: 'M46 64V140', stroke: '#fff', width: 8, opacity: 0.4 },
    ],
  },
  battery: {
    name: 'Battery',
    cavity: 'M56 34H144A12 12 0 0 1 156 46V172A12 12 0 0 1 144 184H56A12 12 0 0 1 44 172V46A12 12 0 0 1 56 34Z', top: 34, bottom: 184, still: true,
    liquid: '#38b26b', empty: 'var(--tk-surface)',
    back: [{ d: 'M80 16H120A6 6 0 0 1 126 22V32H74V22A6 6 0 0 1 80 16Z', fill: 'var(--tk-ink)' }],
    front: [
      { d: 'M56 34H144A12 12 0 0 1 156 46V172A12 12 0 0 1 144 184H56A12 12 0 0 1 44 172V46A12 12 0 0 1 56 34Z', stroke: 'var(--tk-ink)', width: 9 },
      { d: 'M106 72L78 114H98L92 146 122 102H102Z', fill: '#fff', stroke: 'var(--tk-ink)', width: 3 },
    ],
  },
  heart: {
    name: 'Heart',
    cavity: 'M100 184C44 146 12 112 12 70 12 38 36 18 60 18 78 18 92 28 100 44 108 28 122 18 140 18 164 18 188 38 188 70 188 112 156 146 100 184Z', top: 18, bottom: 184,
    liquid: '#ea2e49', empty: 'var(--tk-surface)',
    front: [
      { d: 'M100 184C44 146 12 112 12 70 12 38 36 18 60 18 78 18 92 28 100 44 108 28 122 18 140 18 164 18 188 38 188 70 188 112 156 146 100 184Z', stroke: '#b3152d', width: 8 },
      { d: 'M36 70C36 54 46 44 58 42', stroke: '#fff', width: 9, opacity: 0.5 },
    ],
  },
  fishbowl: {
    name: 'Fish bowl',
    cavity: 'M62 26H138C176 48 192 78 192 110 192 148 170 172 144 184H56C30 172 8 148 8 110 8 78 24 48 62 26Z', top: 40, bottom: 184,
    liquid: '#5cc0ea', empty: 'var(--tk-surface)',
    front: [
      { d: 'M62 26H138C176 48 192 78 192 110 192 148 170 172 144 184H56C30 172 8 148 8 110 8 78 24 48 62 26Z', stroke: '#2c7fa8', width: 7 },
      { d: 'M54 24H146', stroke: '#2c7fa8', width: 11 },
      { d: 'M28 108C28 88 36 72 50 60', stroke: '#fff', width: 8, opacity: 0.6 },
    ],
    float: {
      box: [60, 60],
      shapes: [
        { d: 'M40 42L56 30V56ZM18 32C22 24 32 22 38 32Z', fill: '#e8690b' },
        { d: oval(26, 42, 19, 12), fill: '#ff8a24' },
        { d: oval(16, 39, 2.6), fill: '#15161a' },
      ],
    },
  },
  bulb: {
    name: 'Light bulb',
    cavity: 'M100 12C142 12 170 42 170 78 170 104 154 118 144 134 138 144 138 150 138 156H62C62 150 62 144 56 134 46 118 30 104 30 78 30 42 58 12 100 12Z', top: 12, bottom: 156, still: true,
    liquid: '#ffcd2e', empty: 'var(--tk-surface)',
    front: [
      { d: 'M84 154V104L72 84M116 154V104L128 84M84 104H116', stroke: '#a86d00', width: 5 },
      { d: 'M100 12C142 12 170 42 170 78 170 104 154 118 144 134 138 144 138 150 138 156H62C62 150 62 144 56 134 46 118 30 104 30 78 30 42 58 12 100 12Z', stroke: 'var(--tk-ink)', width: 7 },
      { d: 'M66 166H134M70 180H130M84 193H116', stroke: 'var(--tk-ink)', width: 10 },
    ],
  },
} satisfies Record<string, FillSkin>
