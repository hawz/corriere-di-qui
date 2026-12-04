// The fake classifieds of the newspaper: where they go and how they are drawn. Their texts and images are in
// content/pages/inserzioni.yml.

export interface Classified {
  nome: string
  slogan: string
  immagine: string
}

/** The page every classified leads to. It shows none. */
export const CLASSIFIEDS_PAGE_PATH = '/pubblicita'

/** The places where a classified can appear, each with its shape. No page has all of them. */
export const CLASSIFIED_POSITIONS = {
  'ear-left': 'ear',
  'ear-right': 'ear',
  'home-strip': 'strip',
  'home-column': 'box',
  'home-grid': 'box',
  'article-text': 'strip',
  'article-end': 'strip',
  'news-strip': 'strip',
  'news-grid': 'box',
  'footer': 'strip',
} as const

export type ClassifiedPosition = keyof typeof CLASSIFIED_POSITIONS

/**
 * One classified for each position, at random and never the same twice; with fewer classifieds than positions, the
 * last ones stay empty. `random` is like `Math.random`.
 */
export function drawClassifieds<T, P extends string>(
  classifieds: readonly T[],
  positions: readonly P[],
  random: () => number = Math.random,
): Partial<Record<P, T>> {
  const left = [...classifieds]
  const drawn: Partial<Record<P, T>> = {}
  for (const position of positions) {
    if (!left.length) break
    const [classified] = left.splice(Math.floor(random() * left.length), 1)
    drawn[position] = classified
  }
  return drawn
}

/**
 * The body of an article cut after its `count`-th paragraph: where the classified in the text goes. The second part is
 * empty if nothing follows that paragraph, or if there are not so many.
 */
export function splitAfterParagraph<Node>(nodes: readonly Node[], count: number): [Node[], Node[]] {
  let paragraphs = 0
  const cut = nodes.findIndex(node => Array.isArray(node) && node[0] === 'p' && ++paragraphs === count)
  return cut === -1 ? [[...nodes], []] : [nodes.slice(0, cut + 1), nodes.slice(cut + 1)]
}
