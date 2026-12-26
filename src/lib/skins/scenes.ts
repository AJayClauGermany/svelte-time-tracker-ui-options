import { oval, type Drawing, type Shape } from '../core/art'
import { polar, wedge } from '../core/time'

/** Whole pictures, 300 × 200, for controls that reveal or frame one. Your own photo works in their place. */
const draw = (name: string, ...shapes: Shape[]): Drawing & { name: string } => ({ name, box: [300, 200], shapes })

export const scenes = {
  whale: draw(
    'Whale',
    { d: 'M0 0H300V200H0Z', fill: '#bfe6f5' },
    { d: oval(246, 40, 22), fill: '#ffd34d' },
    { d: 'M150 62C146 44 134 38 122 40 134 46 142 54 146 64ZM154 62C158 44 170 38 182 40 170 46 162 54 158 64Z', fill: '#fff' },
    { d: 'M46 138C46 92 96 64 150 66 204 68 232 98 236 116 248 112 254 98 250 82 262 84 270 92 272 102 280 96 290 96 298 100 292 120 270 138 246 142 236 172 196 186 150 184 92 184 46 176 46 138Z', fill: '#2c6f9e' },
    { d: 'M48 146C80 160 150 168 226 158 208 178 180 186 150 184 96 184 52 176 48 146Z', fill: '#e9f4f8' },
    { d: 'M84 158L88 178M110 163L113 183M138 165V184M166 164L164 184', stroke: '#b4d3e0', width: 4 },
    { d: oval(84, 126, 6), fill: '#10212c' },
    { d: 'M56 146C68 150 78 149 86 144', stroke: '#10212c', width: 4 },
    { d: 'M0 172C25 160 50 160 75 172S125 184 150 172 200 160 225 172 275 184 300 172V200H0Z', fill: '#1a4c70' },
  ),
  mountains: draw(
    'Mountains',
    { d: 'M0 0H300V200H0Z', fill: '#ffb27a' },
    { d: 'M0 0H300V60H0Z', fill: '#ff8f70' },
    { d: oval(196, 92, 34), fill: '#ffe9a8' },
    { d: 'M0 150L62 70 104 122 150 56 214 134 246 104 300 158V200H0Z', fill: '#8b4a7c' },
    { d: 'M62 70L82 95 68 92 58 100 46 91ZM150 56L172 83 156 80 146 90 132 81Z', fill: '#ffe4dd' },
    { d: 'M0 168C50 138 96 160 140 156S240 142 300 166V200H0Z', fill: '#4d2a5c' },
    { d: 'M30 186L40 150 50 186ZM52 190L64 144 76 190ZM232 188L244 146 256 188ZM256 192L266 156 276 192Z', fill: '#2a163a' },
  ),
  balloons: draw(
    'Hot-air balloons',
    { d: 'M0 0H300V200H0Z', fill: '#d8f0ff' },
    { d: oval(60, 150, 40, 14) + oval(92, 140, 30, 16) + oval(236, 170, 44, 14) + oval(206, 162, 26, 14), fill: '#fff' },
    ...[[104, 74, 46, '#e8402a', '#ffd23f'], [218, 62, 32, '#007a63', '#ffe9c7'], [252, 128, 16, '#6c5ce0', '#fff']].flatMap(([x, y, r, a, b]) => {
      const [cx, cy, s] = [x as number, y as number, (r as number) / 46]
      const at = (dx: number, dy: number) => `${cx + dx * s} ${cy + dy * s}`
      return [
        { d: `M${at(0, -46)}C${at(62, -46)} ${at(54, 18)} ${at(12, 50)}H${cx - 12 * s}C${at(-54, 18)} ${at(-62, -46)} ${at(0, -46)}Z`, fill: a as string },
        { d: `M${at(0, -46)}C${at(26, -30)} ${at(24, 20)} ${at(5, 50)}H${cx - 5 * s}C${at(-24, 20)} ${at(-26, -30)} ${at(0, -46)}Z`, fill: b as string },
        { d: `M${at(-10, 52)}L${at(-7, 66)}M${at(10, 52)}L${at(7, 66)}`, stroke: '#7a5230', width: 2 * s },
        { d: `M${at(-9, 66)}H${cx + 9 * s}L${at(7, 80)}H${cx - 7 * s}Z`, fill: '#7a5230' },
      ]
    }),
  ),
} satisfies Record<string, Drawing>

/** Round food and faces, 200 × 200, that can be cut into slices. */
const round = (name: string, ...shapes: Shape[]): Drawing & { name: string } => ({ name, box: 200, shapes })
const spread = (n: number, r: number, from = 0) => Array.from({ length: n }, (_, i) => polar(100, 100, r, from + (i * 360) / n))

export const rounds = {
  pizza: round(
    'Pizza',
    { d: oval(100, 100, 98), fill: '#c9813a' },
    { d: oval(100, 100, 90), fill: '#d8432b' },
    { d: oval(100, 100, 84), fill: '#ffcf5c' },
    { d: spread(6, 58, 30).map((p) => oval(p.x, p.y, 13)).join('') + spread(3, 24, 10).map((p) => oval(p.x, p.y, 11)).join(''), fill: '#c7402d' },
    { d: spread(6, 62, 60).map((p) => `M${p.x - 5} ${p.y}l5 -6 5 6 -5 6Z`).join('') + spread(3, 28, 70).map((p) => `M${p.x - 4} ${p.y}l4 -5 4 5 -4 5Z`).join(''), fill: '#4c8f3a' },
  ),
  orange: round(
    'Orange',
    { d: oval(100, 100, 98), fill: '#f07d12' },
    { d: oval(100, 100, 89), fill: '#fff1d6' },
    { d: Array.from({ length: 12 }, (_, i) => wedge(100, 100, 84, i * 30, i * 30 + 30)).join(''), fill: '#ff9f2e', stroke: '#fff1d6', width: 4 },
  ),
  cake: round(
    'Cake',
    { d: oval(100, 100, 98), fill: '#f6d7c0' },
    { d: oval(100, 100, 88), fill: '#5c3222' },
    { d: oval(100, 100, 66), stroke: '#7b4833', width: 5 },
    { d: spread(12, 77, 15).map((p) => oval(p.x, p.y, 10)).join(''), fill: '#fff6ea' },
    { d: spread(12, 77, 15).map((p) => oval(p.x, p.y - 1, 6)).join(''), fill: '#dc2f45' },
  ),
  plain: round('Your colours', { d: oval(100, 100, 98), fill: 'var(--tk-accent)' }),
} satisfies Record<string, Drawing>
