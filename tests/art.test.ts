import { describe, expect, it } from 'vitest'
import { dress, isAddress, isArt } from '../src/lib/core/art'
import * as skins from '../src/lib/skins'
import { plainDial, type DialSkin } from '../src/lib/skins/dials'

describe('art', () => {
  it.each(['/cat.png', './a/b', '../cat', 'cat.jpg', 'cat.webp?v=2', 'https://example.com/cat', 'data:image/png;base64,AA', 'blob:abc'])('%s is a picture', (s) =>
    expect(isAddress(s)).toBe(true))
  it.each(['🍋', '👩‍🚀', 'A', 'No. 5'])('%s is a glyph', (s) => expect(isAddress(s)).toBe(false))
  it('tells art from a skin', () => {
    expect(isArt({ src: '/a.png' })).toBe(true)
    expect(isArt(skins.marks.cookie)).toBe(true)
    expect(isArt(skins.dials.tomato)).toBe(false)
  })
  it('puts bare art on the defaults and lets a skin override them', () => {
    expect(dress<DialSkin>('🍋', plainDial)).toEqual({ ...plainDial, art: '🍋' })
    const mine = dress<DialSkin>({ art: '🍋', grip: 'red' }, plainDial)
    expect(mine.grip).toBe('red')
    expect(mine.dial).toEqual(plainDial.dial)
  })
})

describe('ready-made skins', () => {
  const { dials, columns, fills, journeys, inflatables, marks, rounds, scenes, stretchers } = skins
  it('are plain data, so they survive JSON', () => {
    const all = { dials, columns, fills, journeys, inflatables, marks, rounds, scenes, stretchers }
    expect(JSON.parse(JSON.stringify(all))).toEqual(all)
  })
  it('have no broken numbers in their paths', () => {
    expect(JSON.stringify({ dials, columns, fills, journeys, inflatables, marks, rounds, scenes, stretchers })).not.toMatch(/NaN|undefined|Infinity/)
  })
  it('keep every dial inside its 300 × 300 square', () => {
    for (const s of Object.values(dials)) {
      expect(s.dial.x - s.dial.r).toBeGreaterThanOrEqual(0)
      expect(s.dial.x + s.dial.r).toBeLessThanOrEqual(300)
      expect(s.dial.y + s.dial.r).toBeLessThanOrEqual(300)
    }
  })
})
