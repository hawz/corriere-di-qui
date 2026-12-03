// The horoscope of the home: a sign and a prediction drawn separately, so every prediction holds for every sign.
// Both lists are in content/pages/oroscopo.yml.

export interface Horoscope {
  sign: string
  prediction: string
}

/** A random sign with a random prediction; `null` if one of the two lists is empty. `random` is like `Math.random`. */
export function drawHoroscope(signs: string[], predictions: string[], random: () => number = Math.random): Horoscope | null {
  const draw = (list: string[]) => list[Math.floor(random() * list.length)]
  const [sign, prediction] = [draw(signs), draw(predictions)]
  return sign && prediction ? { sign, prediction } : null
}
