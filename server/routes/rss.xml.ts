import { queryCollection } from '@nuxt/content/server'
import { buildRss } from '../../app/utils/rss'
import { sezioneLabel } from '../../app/utils/sezioni'
import { SATIRE_NOTICE } from '../../app/utils/satireNotice'

// Generated during the build (see `nitro.prerender` in nuxt.config.ts): a new Articolo in content/news
// appears in the feed with no code change.
export default defineEventHandler(async (event) => {
  const { siteUrl } = useRuntimeConfig(event).public
  const home = await queryCollection(event, 'pages').where('stem', '=', 'pages/home').first()
  const { masthead, tagline } = (home?.meta ?? {}) as { masthead?: string, tagline?: string }
  // Without them the feed would have no title: better no feed, which the tests on the generated site notice.
  if (!masthead || !tagline) throw createError({ statusCode: 500, statusMessage: 'content/pages/home.yml: masthead and tagline are required for the feed' })

  const articles = await queryCollection(event, 'news')
    .select('title', 'description', 'stem', 'date', 'firma', 'sezione')
    .all()

  setHeader(event, 'Content-Type', 'application/rss+xml; charset=utf-8')

  return buildRss({
    siteUrl,
    title: masthead,
    description: `${tagline} ${SATIRE_NOTICE}.`,
    articles: articles.map(article => ({ ...article, sezione: sezioneLabel(article.sezione) })),
  })
})
