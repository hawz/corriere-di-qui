// composables/usePageSeo.ts
export const usePageSeo = ({
  title,
  description,
  image,
  path,
  type = 'website',
  publishedAt,
  byline,
}: {
  title?: string
  description?: string
  image?: string
  /** The path of the page, like `/about`: the canonical address is built from it. */
  path: string
  type?: 'website' | 'article'
  publishedAt?: string
  byline?: string
}) => {
  const site = useSiteConfig()

  const fullTitle = pageTitle(title, site.siteName)
  const metaDescription = description ?? site.description
  // Social networks do not guarantee WebP: for them the CDN generates a JPEG 1200 px wide.
  const socialImage = useImage()(image ?? site.defaultImage, { width: 1200, format: 'jpg' })
  const metaImage = socialImage.startsWith('http') ? socialImage : `${site.siteUrl}${socialImage}`
  const canonical = canonicalUrl(site.siteUrl, path)

  useSeoMeta({
    // Base
    title: fullTitle,
    description: metaDescription,

    // Open Graph
    ogTitle: fullTitle,
    ogDescription: metaDescription,
    ogImage: metaImage,
    ogUrl: canonical,
    ogType: type,
    ogLocale: site.locale,
    ogSiteName: site.siteName,

    // Twitter/X Card
    twitterCard: 'summary_large_image',
    twitterTitle: fullTitle,
    twitterDescription: metaDescription,
    twitterImage: metaImage,
    // ...(site.twitterHandle && { twitterSite: site.twitterHandle }),

    // Article (only if type === 'article')
    ...(type === 'article' && publishedAt && {
      articlePublishedTime: new Date(publishedAt).toISOString(),
    }),
    ...(type === 'article' && byline && {
      articleAuthor: [byline],
    }),
  })

  // Canonical URL
  useHead({
    link: [
      { rel: 'canonical', href: canonical },
    ],
  })
}
