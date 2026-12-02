/**
 * The path without the trailing slash, so that `/about` and `/about/` compare equal.
 * Netlify redirects `/about` to `/about/`, so a page opened directly has the slash and one reached by a click does not.
 * The home stays `/`.
 */
export function withoutTrailingSlash(path: string): string {
  return path.replace(/\/+$/, '') || '/'
}
