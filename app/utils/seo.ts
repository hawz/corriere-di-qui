/** The title of a page for the browser tab and the social previews. */
export function pageTitle(title: string | undefined, siteName: string): string {
  return title ? `${title} — ${siteName}` : siteName
}

/** The canonical address of a page, from its path. The home has no trailing slash. */
export function canonicalUrl(siteUrl: string, path: string): string {
  return path === '/' ? siteUrl : `${siteUrl}${path}`
}
