// The fields of an Articolo, for content.config.ts and for tests/content/validators.ts, which reads from here which
// ones are required. Apart from content.config.ts because that file cannot be imported outside Nuxt: defineCollection
// needs the module to be set up.
import { z } from '@nuxt/content'

export const articleSchema = z.object({
  title: z.string(),
  description: z.string(),
  date: z.string(),
  image: z.string(),
  sezione: z.string(),
  firma: z.string(),
  tags: z.array(z.string()).optional(),
})
