/** Quanti Articoli diversi trovano posto sulla home. */
export const ARTICLES_ON_HOME = 7

/**
 * Come si dispongono sulla home gli Articoli, ricevuti dal più recente:
 * uno in apertura, tre nella colonna a fianco e tre nella griglia.
 */
export function arrangeHome<T>(articles: T[]) {
  const [lead = null, ...others] = articles
  const sidebar = others.slice(0, 3)
  // La griglia mostra prima gli Articoli non ancora visti; se non bastano, si completa con quelli della colonna.
  const grid = [...others.slice(3), ...sidebar].slice(0, 3)
  return { lead, sidebar, grid }
}
