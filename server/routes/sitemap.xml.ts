import { queryCollection } from '@nuxt/content/server'
import { articlePath, sortNewestFirst } from '../../app/utils/articles'
import { STATIC_PAGES } from '../../app/utils/staticPages'

// Generated during the build (see `nitro.prerender` in nuxt.config.ts).
export default defineEventHandler(async (event) => {
  const { siteUrl } = useRuntimeConfig(event).public
  const articles = sortNewestFirst(await queryCollection(event, 'news').all())

  const urls = [
    ...STATIC_PAGES.map(({ path, sitemapPriority }) => ({ path, priority: sitemapPriority })),
    ...articles.map(article => ({ path: articlePath(article.stem), priority: '0.8', lastmod: article.date })),
  ]

  setHeader(event, 'Content-Type', 'application/xml')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => `  <url>
    <loc>${siteUrl}${url.path}</loc>${'lastmod' in url ? `
    <lastmod>${url.lastmod}</lastmod>` : ''}
    <priority>${url.priority}</priority>
  </url>`).join('\n')}
</urlset>
`
})
