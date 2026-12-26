import { oval, type Art, type Drawing, type Shape } from '../core/art'
import { polar, wedge } from '../core/time'

/** A body for the wind-up timer, with the working dial set into it. */
export interface DialSkin {
  name?: string
  /** The body, drawn behind the dial in a 300 × 300 square. */
  art: Art
  /** Drawn in front of the dial: paws, a leaf, a ring. */
  over?: Art
  /** Middle and radius of the dial in the same square. */
  dial?: { x: number; y: number; r: number }
  /** Turns with the dial, under the numbers. Drawn to fill the dial. */
  faceArt?: Art
  /** Colours: dial, numbers, knob, and the handle across the knob. */
  face?: string
  ink?: string
  grip?: string
  handle?: string
}

/** What a bare emoji or picture gets. */
export const plainDial = { dial: { x: 150, y: 160, r: 88 }, face: '#fffdf7', ink: '#15161a', grip: 'var(--tk-accent)', handle: 'var(--tk-on-accent)' }

const cream = '#fff6ea'
const ink = '#15161a'
const draw = (...shapes: Shape[]): Drawing => ({ box: 300, shapes })
const full = { x: 150, y: 158, r: 108 }

/** The cut face of a citrus fruit, one segment per five minutes. */
const citrus = (flesh: string, pith: string): Drawing => ({
  box: 216,
  shapes: Array.from({ length: 12 }, (_, i) => ({ d: wedge(108, 108, 100, i * 30, i * 30 + 30), fill: flesh, stroke: pith, width: 5 })),
})
const ring = (n: number, r: number, size: number, from = 0) =>
  Array.from({ length: n }, (_, i) => polar(108, 108, r, from + (i * 360) / n)).map((p) => oval(p.x, p.y, size)).join('')

export const dials = {
  tomato: {
    name: 'Tomato',
    art: draw(
      { d: 'M150 34C230 20 292 78 288 160S232 296 150 296 16 242 12 160 70 20 150 34Z', fill: '#e8402a' },
      { d: 'M150 34C230 20 292 78 288 160S232 296 150 296C230 270 262 220 258 152S216 40 150 34Z', fill: '#c62d1b' },
      { d: 'M150 40C128 22 104 22 88 34 108 42 118 52 150 48 182 52 192 42 212 34 196 22 172 22 150 40Z', fill: '#2f8f3f' },
      { d: 'M146 44C144 28 148 16 158 6L168 12C158 22 156 32 156 44Z', fill: '#24742f' },
    ),
    dial: full, face: cream, ink, grip: '#e8402a', handle: cream,
  },
  apple: {
    name: 'Apple',
    art: draw(
      { d: 'M150 46C182 22 250 26 278 84 306 150 268 298 196 298 176 298 168 290 150 290S124 298 104 298C32 298 -6 150 22 84 50 26 118 22 150 46Z', fill: '#83b81f' },
      { d: 'M222 34C250 42 268 62 278 84 306 150 268 298 196 298 184 298 176 295 168 292 262 250 280 130 222 34Z', fill: '#65941a' },
      { d: 'M145 56C143 36 136 22 126 12L137 5C149 18 155 36 156 56Z', fill: '#6b4423' },
      { d: 'M156 38C166 8 198 -2 230 6 224 36 192 52 156 38Z', fill: '#2f8f3f' },
    ),
    dial: { x: 150, y: 166, r: 104 }, face: '#fbffe9', ink, grip: '#d8352a', handle: '#fbffe9',
  },
  orange: {
    name: 'Orange',
    art: draw(
      { d: oval(150, 158, 138), fill: '#f98a1c' },
      { d: 'M178 23A138 138 0 0 1 178 293C286 236 286 80 178 23Z', fill: '#e06f0a' },
      { d: oval(150, 158, 118), fill: '#fff1d6' },
      { d: 'M150 30C160 4 194 -4 222 4 212 32 184 44 150 30Z', fill: '#2f8f3f' },
      { d: oval(148, 27, 7), fill: '#24742f' },
    ),
    dial: { x: 150, y: 158, r: 112 }, face: '#fff1d6', faceArt: citrus('#ffb44a', '#fff1d6'), ink: '#3a1a00', grip: '#f98a1c', handle: '#fff1d6',
  },
  lemon: {
    name: 'Lemon',
    art: draw(
      { d: 'M12 158C6 146 8 136 22 134 38 76 90 38 150 38S262 76 278 134C292 136 294 146 288 158 294 170 292 180 278 182 262 240 210 278 150 278S38 240 22 182C8 180 6 170 12 158Z', fill: '#ffd91f' },
      { d: 'M196 46C240 60 268 96 278 134 292 136 294 146 288 158 294 170 292 180 278 182 268 220 240 256 196 270 262 210 262 106 196 46Z', fill: '#eabb00' },
      { d: 'M206 52C206 20 236 4 268 8 266 40 240 60 206 52Z', fill: '#2f8f3f' },
    ),
    dial: { x: 150, y: 158, r: 104 }, face: '#fffbe0', faceArt: citrus('#ffec7a', '#fffbe0'), ink: '#2e2600', grip: '#eabb00', handle: '#fffbe0',
  },
  strawberry: {
    name: 'Strawberry',
    art: draw(
      { d: 'M150 40C196 18 284 26 288 104 292 178 214 298 150 298S8 178 12 104C16 26 104 18 150 40Z', fill: '#ea2e49' },
      { d: 'M232 34C268 44 286 70 288 104 292 178 214 298 150 298 236 250 284 130 232 34Z', fill: '#c41c37' },
      { d: [[36, 90], [30, 128], [44, 172], [62, 212], [92, 248], [262, 92], [270, 130], [256, 174], [236, 214], [206, 250], [150, 280], [60, 60], [240, 60]].map(([x, y]) => oval(x, y, 3.5, 5.5)).join(''), fill: '#ffd98a' },
      { d: 'M150 34C132 46 116 66 96 64 98 50 104 44 112 38 88 42 70 36 58 22 84 16 110 14 134 22L140 2H160L166 22C190 14 216 16 242 22 230 36 212 42 188 38 196 44 202 50 204 64 184 66 168 46 150 34Z', fill: '#2f8f3f' },
    ),
    dial: { x: 150, y: 156, r: 96 }, face: '#fff4f2', ink, grip: '#ea2e49', handle: '#fff4f2',
  },
  watermelon: {
    name: 'Watermelon',
    art: draw(
      { d: oval(150, 154, 142), fill: '#2e8b46' },
      { d: Array.from({ length: 12 }, (_, i) => wedge(150, 154, 142, i * 30 + 6, i * 30 + 17)).join(''), fill: '#1c6632' },
      { d: oval(150, 154, 120), fill: '#e9f7cf' },
    ),
    dial: { x: 150, y: 154, r: 112 }, face: '#ff7d7a', faceArt: { box: 216, shapes: [{ d: ring(12, 64, 4, 15), fill: '#3c1518' }] }, ink: '#3c1518', grip: '#2e8b46', handle: '#e9f7cf',
  },
  avocado: {
    name: 'Avocado',
    art: draw(
      { d: 'M150 2C196 2 214 44 232 88 252 130 272 156 270 196 266 258 214 298 150 298S34 258 30 196C28 156 48 130 68 88 86 44 104 2 150 2Z', fill: '#3f5a24' },
      { d: 'M150 16C186 16 202 54 220 96 238 134 258 160 256 196 252 250 206 284 150 284S48 250 44 196C42 160 62 134 80 96 98 54 114 16 150 16Z', fill: '#b9cf5a' },
      { d: 'M150 28C178 28 192 62 208 100 226 138 246 164 244 196 240 242 200 272 150 272S60 242 56 196C54 164 74 138 92 100 108 62 122 28 150 28Z', fill: '#e3eb9b' },
    ),
    dial: { x: 150, y: 184, r: 88 }, face: '#eef3bd', ink: '#26340f', grip: '#7a4a24', handle: '#c98f56',
  },
  egg: {
    name: 'Fried egg',
    art: draw(
      { d: 'M150 14C194 2 234 26 250 62 268 90 300 112 294 158 290 200 262 212 250 242 232 288 186 300 150 288 112 304 62 296 48 246 38 214 6 200 6 158 4 116 38 100 52 64 68 26 110 4 150 14Z', fill: '#d9cdb8' },
      { d: 'M150 10C194 -2 232 22 248 56 266 84 296 106 290 152 286 194 258 206 246 236 228 280 184 292 150 280 112 296 66 288 52 240 42 208 10 194 10 152 8 112 42 96 56 60 70 22 110 0 150 10Z', fill: '#ffffff' },
    ),
    dial: { x: 150, y: 150, r: 104 }, face: '#ffffff', ink, grip: '#ffb400', handle: '#fff1c2',
  },
  pumpkin: {
    name: 'Pumpkin',
    art: draw(
      { d: 'M140 48C136 28 128 18 116 12L132 2C152 12 162 26 164 48Z', fill: '#4c7a34' },
      { d: oval(70, 170, 64, 112) + oval(230, 170, 64, 112), fill: '#d8650d' },
      { d: oval(104, 168, 68, 122) + oval(196, 168, 68, 122), fill: '#ee7d18' },
      { d: oval(150, 168, 60, 128), fill: '#fb9430' },
    ),
    dial: { x: 150, y: 168, r: 100 }, face: '#fff3df', ink, grip: '#ee7d18', handle: '#fff3df',
  },
  doughnut: {
    name: 'Doughnut',
    art: draw(
      { d: oval(150, 152, 146), fill: '#c98244' },
      { d: oval(150, 152, 146), stroke: '#a96830', width: 4 },
      { d: 'M150 16C176 12 196 26 218 32 244 42 256 66 268 86 286 108 282 132 284 154 286 182 270 198 260 220 250 246 224 254 204 268 182 284 162 276 140 280 114 282 98 266 78 254 54 244 46 220 32 200 16 180 22 158 18 138 18 112 36 96 48 76 62 52 84 44 104 30 120 18 134 18 150 16Z', fill: '#ff8fbd' },
      ...([['#fff', 0], ['#ffd23f', 24], ['#48c4d8', 48]] as const).map(([stroke, from]) => ({
        d: Array.from({ length: 5 }, (_, i) => {
          const a = polar(150, 152, 112 + ((i * 7) % 14), from + i * 72)
          const t = polar(0, 0, 7, from * 5 + i * 130)
          return `M${a.x - t.x} ${a.y - t.y}L${a.x + t.x} ${a.y + t.y}`
        }).join(''),
        stroke, width: 7,
      })),
    ),
    dial: { x: 150, y: 152, r: 92 }, face: '#fff6ea', ink, grip: '#ff8fbd', handle: '#fff',
  },
  cat: {
    name: 'Cat',
    art: draw(
      { d: 'M58 92C48 60 48 28 54 8 78 14 100 28 112 42 136 36 164 36 188 42 200 28 222 14 246 8 252 28 252 60 242 92 276 128 288 170 284 210 280 272 224 298 150 298S20 272 16 210C12 170 24 128 58 92Z', fill: '#f0a04b' },
      { d: 'M66 28C80 34 90 42 98 50L68 72C64 56 64 40 66 28ZM234 28C220 34 210 42 202 50L232 72C236 56 236 40 234 28Z', fill: '#ffd0b8' },
      { d: 'M136 38L139 58M150 36V60M164 38L161 58', stroke: '#c9742a', width: 7 },
      { d: oval(104, 78, 8, 10) + oval(196, 78, 8, 10), fill: ink },
      { d: oval(107, 74, 2.6) + oval(199, 74, 2.6), fill: '#fff' },
    ),
    over: draw(
      { d: 'M150 90L141 81H159Z', fill: '#d8576b' },
      { d: 'M88 288C62 296 40 288 42 270 44 256 70 252 88 260ZM212 288C238 296 260 288 258 270 256 256 230 252 212 260Z', fill: '#ffc27d' },
    ),
    dial: { x: 150, y: 190, r: 94 }, face: '#fff6ea', ink, grip: '#f0a04b', handle: '#fff6ea',
  },
  penguin: {
    name: 'Penguin',
    art: draw(
      { d: 'M36 150C8 176 0 214 8 246 24 244 40 226 48 206ZM264 150C292 176 300 214 292 246 276 244 260 226 252 206Z', fill: '#1f2a44' },
      { d: 'M150 4C216 4 262 60 266 144 270 232 232 290 150 290S30 232 34 144C38 60 84 4 150 4Z', fill: '#2b3a5e' },
      { d: 'M150 60C166 30 214 34 218 74 220 100 200 108 150 108S80 100 82 74C86 34 134 30 150 60Z', fill: '#fff' },
      { d: oval(118, 66, 7, 9) + oval(182, 66, 7, 9), fill: ink },
      { d: oval(108, 290, 32, 9) + oval(192, 290, 32, 9), fill: '#ff9d1f' },
    ),
    over: draw({ d: 'M150 100L134 80C142 74 158 74 166 80Z', fill: '#ff9d1f' }),
    dial: { x: 150, y: 190, r: 90 }, face: '#fff', ink, grip: '#2b3a5e', handle: '#fff',
  },
  frog: {
    name: 'Frog',
    art: draw(
      { d: oval(88, 52, 40) + oval(212, 52, 40), fill: '#4fae4a' },
      { d: 'M150 48C236 44 292 104 290 178 288 256 230 298 150 298S12 256 10 178C8 104 64 44 150 48Z', fill: '#4fae4a' },
      { d: oval(88, 50, 26) + oval(212, 50, 26), fill: '#fff' },
      { d: oval(92, 54, 13) + oval(208, 54, 13), fill: ink },
      { d: oval(97, 49, 4) + oval(213, 49, 4), fill: '#fff' },
    ),
    dial: { x: 150, y: 184, r: 100 }, face: '#f3fbdc', ink, grip: '#e2514c', handle: '#f3fbdc',
  },
  planet: {
    name: 'Planet',
    art: draw(
      { d: oval(40, 28, 4) + oval(262, 24, 5) + oval(284, 262, 4) + oval(14, 104, 3) + oval(92, 14, 3), fill: '#e6b85c' },
      { d: 'M-2 222A170 44 -24 1 0 302 94A170 44 -24 1 0 -2 222Z', stroke: '#e6b85c', width: 13 },
      { d: oval(150, 158, 122), fill: '#6c5ce0' },
      { d: 'M178 39A122 122 0 0 1 178 277C268 226 268 90 178 39Z', fill: '#5242bd' },
    ),
    dial: { x: 150, y: 158, r: 102 }, face: '#f2efff', ink: '#1c1546', grip: '#e6b85c', handle: '#1c1546',
  },
  plain: {
    name: 'Your colours',
    art: draw({ d: oval(150, 150, 134), fill: 'var(--tk-accent)' }),
    dial: { x: 150, y: 150, r: 116 }, face: 'var(--tk-surface)', ink: 'var(--tk-ink)', grip: 'var(--tk-accent)', handle: 'var(--tk-on-accent)',
  },
} satisfies Record<string, DialSkin>
