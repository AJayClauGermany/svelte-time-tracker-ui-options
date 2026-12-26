import { oval, type Drawing, type Shape } from '../core/art'
import { polar } from '../core/time'
import { dials } from './dials'

/** Small things to count with. Any emoji or picture works in their place. */
const draw = (...shapes: Shape[]): Drawing => ({ box: 100, shapes })
const star = (r0: number, r1: number, n = 5) =>
  `M${Array.from({ length: n * 2 }, (_, i) => polar(50, 53, i % 2 ? r1 : r0, (i * 180) / n)).map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}Z`

export const marks = {
  cookie: draw(
    { d: oval(50, 50, 46), fill: '#b9743a' },
    { d: oval(48, 47, 42), fill: '#dda05c' },
    { d: oval(34, 32, 7) + oval(62, 26, 5.5) + oval(70, 52, 7.5) + oval(44, 58, 6) + oval(24, 58, 5) + oval(58, 76, 6.5), fill: '#5a3018' },
  ),
  strawberry: dials.strawberry.art,
  apple: dials.apple.art,
  tomato: dials.tomato.art,
  star: draw({ d: star(48, 23), fill: '#ffbf1f', stroke: '#ffbf1f', width: 6 }, { d: star(30, 14), fill: '#ffdc6b', stroke: '#ffdc6b', width: 4 }),
  heart: draw(
    { d: 'M50 92C20 70 4 52 4 32 4 16 16 6 28 6 38 6 46 12 50 20 54 12 62 6 72 6 84 6 96 16 96 32 96 52 80 70 50 92Z', fill: '#ea2e49' },
    { d: 'M18 34C18 26 22 21 29 20', stroke: '#ff9dab', width: 6 },
  ),
  paw: draw(
    { d: 'M50 46C66 46 80 64 80 78 80 90 70 94 62 91 54 88 46 88 38 91 30 94 20 90 20 78 20 64 34 46 50 46Z', fill: '#6b4a3a' },
    { d: oval(17, 44, 10, 13) + oval(38, 22, 10, 14) + oval(62, 22, 10, 14) + oval(83, 44, 10, 13), fill: '#6b4a3a' },
  ),
  cup: draw(
    { d: 'M72 40H82A12 12 0 0 1 82 66H70', stroke: '#2f6fb3', width: 8 },
    { d: 'M14 32H76V62C76 80 64 88 45 88S14 80 14 62Z', fill: '#3f8ad6' },
    { d: 'M34 22C30 16 38 12 34 5M54 22C50 16 58 12 54 5', stroke: '#9aa3b2', width: 5 },
  ),
  bead: draw({ d: oval(50, 50, 44), fill: 'var(--tk-accent)' }, { d: 'M26 40C30 28 40 22 50 21', stroke: 'var(--tk-on-accent)', width: 7, opacity: 0.55 }),
} satisfies Record<string, Drawing>
