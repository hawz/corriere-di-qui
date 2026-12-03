/**
 * The sections of the newspaper, in the order they appear in menu, footer and filter.
 * Only those with at least one article show there.
 * The color classes are written in full: Tailwind generates only the ones it finds in the files.
 */
export const SECTIONS = [
  { slug: 'attualita', label: 'Attualità', textClass: 'text-newsred', borderClass: 'border-newsred' },
  { slug: 'tech', label: 'Tech', textClass: 'text-newsblue', borderClass: 'border-newsblue' },
  { slug: 'opinioni', label: 'Opinioni', textClass: 'text-newsgreen', borderClass: 'border-newsgreen' },
]

/** The sections that have at least one article, in the order of the list. */
export function sectionsWithArticles(articles: { sezione?: string }[]) {
  return SECTIONS.filter(section => articles.some(article => article.sezione === section.slug))
}

const findSection = (slug: string | undefined) => SECTIONS.find(section => section.slug === slug)

/** The name of a section for the reader; empty if it is not in the list. */
export function sectionName(slug: string | undefined): string {
  return findSection(slug)?.label ?? ''
}

/** The color class of a section; grey if it is not in the list. */
export function sectionTextClass(slug: string | undefined): string {
  return findSection(slug)?.textClass ?? 'text-muted'
}
