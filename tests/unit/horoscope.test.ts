import { describe, expect, it } from 'vitest'
import { drawHoroscope } from '../../app/utils/horoscope'

const SIGNS = ['Ariete', 'Toro', 'Gemelli']
const PREDICTIONS = ['Prima.', 'Seconda.']

// A random source that gives the values in turn, as Math.random would: from 0 up to, not including, 1.
const sequence = (...values: number[]) => () => values.shift()!

describe('drawHoroscope', () => {
  it('draws the sign and the prediction separately', () => {
    expect(drawHoroscope(SIGNS, PREDICTIONS, sequence(0, 0.99))).toEqual({ sign: 'Ariete', prediction: 'Seconda.' })
    expect(drawHoroscope(SIGNS, PREDICTIONS, sequence(0.99, 0))).toEqual({ sign: 'Gemelli', prediction: 'Prima.' })
  })

  it.each([
    { missing: 'predictions', signs: SIGNS, predictions: [] },
    { missing: 'signs', signs: [], predictions: PREDICTIONS },
  ])('draws nothing without $missing', ({ signs, predictions }) => {
    expect(drawHoroscope(signs, predictions)).toBeNull()
  })

  it('draws from the lists it receives when no random source is given', () => {
    const horoscope = drawHoroscope(SIGNS, PREDICTIONS)
    expect(SIGNS).toContain(horoscope?.sign)
    expect(PREDICTIONS).toContain(horoscope?.prediction)
  })
})
