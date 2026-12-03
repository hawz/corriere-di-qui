/**
 * The path without the trailing slash, so that `/about` and `/about/` compare equal.
 * Netlify redirects `/about` to `/about/`, so a page opened directly has the slash and one reached by a click does not.
 * The home stays `/`.
 */
export function withoutTrailingSlash(path: string): string {
  return path.replace(/\/+$/, '') || '/'
}

/**
 * The file `nuxt generate` writes for a page, relative to the output folder: `index.html` for the home, `<path>.html`
 * for the others (`prerender.autoSubfolderIndex` is off, see nuxt.config.ts). Netlify serves `/about` from `about.html`.
 */
export function generatedPageFile(path: string): string {
  const withoutSlash = withoutTrailingSlash(path)
  return withoutSlash === '/' ? 'index.html' : `${withoutSlash.slice(1)}.html`
}
