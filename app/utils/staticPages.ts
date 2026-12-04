// The pages of the site that are not an article, for the sitemap and `verify:deploy`.
// tests/site/ keeps its own list: it is what the generated site is checked against.
// No imports: Node runs scripts/verify-deploy.ts with this file as it is.
export const STATIC_PAGES = [
  { path: '/', sitemapPriority: '1.0' },
  { path: '/news', sitemapPriority: '0.9' },
  { path: '/about', sitemapPriority: '0.7' },
  // CLASSIFIEDS_PAGE_PATH, written here: no imports.
  { path: '/pubblicita', sitemapPriority: '0.3' },
]
