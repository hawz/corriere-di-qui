/** How many different articles fit on the home. */
export const ARTICLES_ON_HOME = 7

/**
 * How the articles, received newest first, are arranged on the home:
 * one as the lead, three in the column beside it and three in the grid.
 */
export function arrangeHome<T>(articles: T[]) {
  const [lead = null, ...others] = articles
  const sidebar = others.slice(0, 3)
  // The grid shows first the articles not seen yet; if they are not enough, those of the column complete it.
  const grid = [...others.slice(3), ...sidebar].slice(0, 3)
  return { lead, sidebar, grid }
}
