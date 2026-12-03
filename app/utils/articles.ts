// The rules about the articles: their address and their order. Pure, shared by pages, server routes and the feed.
// An article is identified by its `stem`, like `news/my-article`.

/** The address of an article, from the site root. */
export function articlePath(stem: string): string {
  return `/${stem}`
}

/** The `stem` of the article at `/news/<slug>`: what its page looks it up by. */
export function articleStem(slug: string): string {
  return `news/${slug}`
}

interface Sortable {
  /** `YYYY-MM-DD`, as in the frontmatter. */
  date: string
  stem: string
}

/**
 * A copy of the articles, newest first; on the same day by `stem`, so that the order is the same everywhere.
 * Sorted here and not in the query, so that the pages and the feed follow one rule.
 */
export function sortNewestFirst<T extends Sortable>(articles: readonly T[]): T[] {
  return [...articles].sort((a, b) => b.date.localeCompare(a.date) || a.stem.localeCompare(b.stem))
}
