import { describe, expect, it } from 'vitest'
import { brief, clock, delta, hms, human, parseSpoken, parseTime, span, turn } from '../src/lib/core/time'

const at = (h: number, m = 0) => h * 60 + m

describe('parseTime', () => {
  const morning = at(8)
  const evening = at(20)
  it.each([
    ['7:30p', at(19, 30)], ['7:30 pm', at(19, 30)], ['12am', 0], ['12 pm', at(12)], ['1930', at(19, 30)], ['0705', at(7, 5)],
    ['noon', at(12)], ['midnight', 0], ['half past 7', at(7, 30)], ['half 7', at(7, 30)], ['quarter to 9', at(8, 45)],
    ['a quarter past nine', at(9, 15)], ['twenty five to 6 pm', at(17, 35)], ["7 o'clock", at(7)], ['19.45', at(19, 45)],
    ['+45', at(8, 45)], ['+1h 30m', at(9, 30)], ['-1h', at(7)], ['−15', at(7, 45)], ['in 20 min', at(10, 20)], ['in 2 hours', at(12)],
  ])('%s', (text, want) => expect(parseTime(text, morning, at(10))).toBe(want))

  it('keeps a bare hour in the current half of the day', () => {
    expect(parseTime('7', morning)).toBe(at(7))
    expect(parseTime('7', evening)).toBe(at(19))
    expect(parseTime('quarter to 9', evening)).toBe(at(20, 45))
  })
  it('wraps past midnight', () => {
    expect(parseTime('+90', at(23))).toBe(at(0, 30))
    expect(parseTime('ten to 12 am', evening)).toBe(at(23, 50))
  })
  it.each(['', 'hello', '25:00', '7:75', '13pm', '+', 'half', 'quarter to'])('rejects %j', (text) => expect(parseTime(text, morning)).toBeNull())
})

describe('parseSpoken', () => {
  it.each([
    ['Set it to half past seven.', at(7, 30)], ['quarter to nine', at(8, 45)], ['7:45 p.m.', at(19, 45)], ['seven forty five', at(7, 45)],
    ['seven forty-five PM', at(19, 45)], ['six oh five', at(6, 5)], ['make it ten thirty please', at(10, 30)], ['noon', at(12)],
    ['in twenty minutes', at(10, 20)], ['in an hour', at(11)], ['in half an hour', at(10, 30)], ['in two hours', at(12)],
    ['an hour later', at(9)], ['ten minutes earlier', at(7, 50)], ['twenty minutes from now', at(10, 20)], ['nine in the evening', at(21)],
    ['twenty past six', at(6, 20)], ['twenty to nine', at(8, 40)], ['eleven fifteen at night', at(23, 15)], ["7 o'clock", at(7)],
  ])('%s', (text, want) => expect(parseSpoken(text, at(8), at(10))).toBe(want))
  it.each(['', 'what is for lunch', 'to', 'in a bit'])('rejects %j', (text) => expect(parseSpoken(text, at(8), at(10))).toBeNull())
})

describe('formatting', () => {
  it('writes clock times', () => {
    expect(clock(0)).toBe('12:00 AM')
    expect(clock(at(12))).toBe('12:00 PM')
    expect(clock(at(19, 5), false)).toBe('19:05')
    expect(clock(1440 + 30)).toBe('12:30 AM')
  })
  it('writes durations', () => {
    expect(hms(3909)).toBe('1:05:09')
    expect(human(3900)).toBe('1 h 5 min')
    expect(human(0)).toBe('0 min')
    expect(brief(3900)).toBe('1h 05m')
    expect(brief(90)).toBe('1m 30s')
    expect(delta(-900)).toBe('−15 min')
  })
})

describe('circular maths', () => {
  it('measures ranges over midnight', () => {
    expect(span(at(23), at(7))).toBe(480)
    expect(span(at(9), at(9))).toBe(0)
  })
  it('turns the short way', () => {
    expect(turn(350, 10)).toBe(20)
    expect(turn(10, 350)).toBe(-20)
  })
})
