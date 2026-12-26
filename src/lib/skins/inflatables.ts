import { oval, type Drawing, type Shape } from '../core/art'

/** Things to blow up, 200 × 240, with the neck at the bottom middle. */
const draw = (name: string, ...shapes: Shape[]): Drawing & { name: string } => ({ name, box: [200, 240], shapes })

export const inflatables = {
  balloon: draw(
    'Balloon',
    { d: 'M100 220L86 240H114Z', fill: '#b51c30' },
    { d: 'M100 4C156 4 192 48 192 100 192 158 138 206 100 224 62 206 8 158 8 100 8 48 44 4 100 4Z', fill: '#ea2e49' },
    { d: 'M150 18C178 34 192 66 192 100 192 158 138 206 100 224 160 170 178 90 150 18Z', fill: '#c41c37' },
    { d: 'M36 92C38 64 52 46 72 38', stroke: '#fff', width: 12, opacity: 0.55 },
  ),
  puffer: draw(
    'Puffer fish',
    { d: [[100, 0], [40, 22], [160, 22], [4, 70], [196, 70], [2, 180], [198, 180], [40, 226], [160, 226]].map(([x, y]) => `M${x} ${y}L${100 + (x - 100) * 0.6 - (y - 124) * 0.12} ${124 + (y - 124) * 0.6 + (x - 100) * 0.12}L${100 + (x - 100) * 0.6 + (y - 124) * 0.12} ${124 + (y - 124) * 0.6 - (x - 100) * 0.12}Z`).join(''), fill: '#d98a12' },
    { d: 'M14 120C-8 96 -8 152 14 136ZM186 120C208 96 208 152 186 136Z', fill: '#d98a12' },
    { d: oval(100, 124, 88, 96), fill: '#ffc13b' },
    { d: 'M16 146C34 176 166 176 184 146 180 192 144 220 100 220S20 192 16 146Z', fill: '#fff3d6' },
    { d: oval(64, 92, 20) + oval(136, 92, 20), fill: '#fff' },
    { d: oval(68, 94, 10) + oval(132, 94, 10), fill: '#15161a' },
    { d: oval(100, 138, 15, 11), fill: '#e2514c' },
    { d: oval(100, 138, 7, 5), fill: '#6d1f1c' },
  ),
  bubblegum: draw(
    'Bubble gum',
    { d: 'M100 6C160 6 196 56 196 116S154 228 100 238C46 228 4 176 4 116S40 6 100 6Z', fill: '#ff8fbd' },
    { d: 'M34 104C36 70 54 48 78 40', stroke: '#fff', width: 14, opacity: 0.7 },
    { d: 'M44 128V132', stroke: '#fff', width: 14, opacity: 0.7 },
  ),
} satisfies Record<string, Drawing>
