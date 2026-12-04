import { describe, expect, it } from 'vitest'
import { tickerSeconds } from '../../app/utils/ticker'

describe('tickerSeconds', () => {
  it('keeps the first four headlines, 378 characters, at about 35 seconds a loop', () => {
    expect(tickerSeconds(['a'.repeat(200), 'b'.repeat(178)])).toBe(34)
  })

  it('grows with the text, so the reading speed stays the same', () => {
    expect(tickerSeconds(['a'.repeat(1000)])).toBe(90)
  })

  it('is zero without headlines', () => {
    expect(tickerSeconds()).toBe(0)
  })
})
