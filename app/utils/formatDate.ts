/**
 * A date written in Italian, like «31 marzo 2026»; an empty string if it is missing.
 *
 * A `YYYY-MM-DD` string is a calendar day, so it comes out the same in every time zone.
 * A `Date` is a moment, and is written in the reader's time zone.
 */
export function formatDate(date: string | Date | null | undefined, options: { weekday?: 'long' } = {}): string {
  if (!date) return ''
  return new Date(date).toLocaleDateString('it-IT', {
    ...options,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: typeof date === 'string' ? 'UTC' : undefined,
  })
}
