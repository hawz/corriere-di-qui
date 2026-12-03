import { afterEach, describe, expect, it, vi } from 'vitest'
import { formatDate } from '../../app/utils/formatDate'

describe('formatDate', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('writes a valid date in Italian', () => {
    expect(formatDate('2026-03-31')).toBe('31 marzo 2026')
  })

  it.each([undefined, null, ''])('writes nothing if the date is missing (%j)', (missing) => {
    expect(formatDate(missing)).toBe('')
  })

  // The date of an article is a calendar day: it must not change with the reader's time zone.
  it.each(['America/New_York', 'Pacific/Auckland'])('writes the same day with the time zone %s', (zone) => {
    vi.stubEnv('TZ', zone)
    expect(formatDate('2026-03-31')).toBe('31 marzo 2026')
  })

  // The header shows the reader's today, so a moment (Date) is written in their time zone.
  it("writes the day of the week too, in the reader's time zone", () => {
    vi.stubEnv('TZ', 'Pacific/Auckland')
    // In New Zealand it is already the 26th while in UTC it is still the 25th.
    expect(formatDate(new Date('2026-11-25T20:00:00Z'), { weekday: 'long' })).toBe('giovedì 26 novembre 2026')
  })
})
