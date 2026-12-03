import { queryCollection } from '@nuxt/content/server'
import { buildRss } from '../../app/utils/rss'
import { sezioneLabel } from '../../app/utils/sezioni'
import { SITE_NAME, TAGLINE } from '../../app/utils/newspaper'
import { SATIRE_NOTICE } from '../../app/utils/satireNotice'

// Generated during the build (see `nitro.prerender` in nuxt.config.ts): a new Articolo in content/news
// appears in the feed with no code change.
export default defineEventHandler(async (event) => {
  const { siteUrl } = useRuntimeConfig(event).public
  const articles = await queryCollection(event, 'news')
    .select('title', 'description', 'stem', 'date', 'firma', 'sezione')
    .all()

  setHeader(event, 'Content-Type', 'application/rss+xml; charset=utf-8')

  return buildRss({
    siteUrl,
    title: SITE_NAME,
    description: `${TAGLINE} ${SATIRE_NOTICE}.`,
    articles: articles.map(article => ({ ...article, sezione: sezioneLabel(article.sezione) })),
  })
})
