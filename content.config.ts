// content.config.ts
import { defineContentConfig, defineCollection, z } from '@nuxt/content'
import { articleSchema } from './articleSchema'

export default defineContentConfig({
  collections: {
    pages: defineCollection({
      type: 'data',
      source: 'pages/*.yml',
      // The type of a `data` collection requires a schema. It is empty: the fields of the files stay in `meta` (see usePageData).
      schema: z.object({}),
    }),
    news: defineCollection({
      type: 'page',
      source: 'news/*.md',
      schema: articleSchema,
    }),
  },
})
