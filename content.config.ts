// content.config.ts
import { defineContentConfig, defineCollection, z } from '@nuxt/content'
import { articleSchema } from './articleSchema'

export default defineContentConfig({
  collections: {
    pages: defineCollection({
      type: 'data',
      source: 'pages/*.yml',
      // Il tipo di una collezione `data` richiede uno schema. È vuoto: i campi dei file restano in `meta` (vedi usePageData).
      schema: z.object({}),
    }),
    news: defineCollection({
      type: 'page',
      source: 'news/*.md',
      schema: articleSchema,
    }),
  },
})
