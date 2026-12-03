/** The query parameter that filters `/news` by section. */
export const SECTION_PARAM = 'sezione'

/** The address of a section: `/news`, filtered. */
export function sectionPath(slug: string): string {
  return `/news?${SECTION_PARAM}=${slug}`
}

export interface MenuEntry {
  label: string
  path: string
  /** The slug, on the entries of a section. */
  section?: string
}

/** The entries of the header menus and of the footer: the front page, the sections received, "Chi siamo". */
export function menuEntries(sections: { slug: string, label: string }[]): MenuEntry[] {
  return [
    { label: 'Prima Pagina', path: '/' },
    ...sections.map(({ slug, label }) => ({ label, path: sectionPath(slug), section: slug })),
    { label: 'Chi siamo', path: '/about' },
  ]
}
