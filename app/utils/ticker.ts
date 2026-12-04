// One loop lasts in proportion to the text: adding headlines must not make the ticker scroll faster.
const SECONDS_PER_CHARACTER = 0.09

export function tickerSeconds(headlines: string[] = []): number {
  return Math.round(headlines.join('').length * SECONDS_PER_CHARACTER)
}
