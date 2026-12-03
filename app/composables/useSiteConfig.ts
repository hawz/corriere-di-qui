// composables/useSiteConfig.ts
export const useSiteConfig = () => ({
  siteName: SITE_NAME,
  siteUrl: useRuntimeConfig().public.siteUrl,
  description: `Notizie locali, tech e satira. ${TAGLINE}`,
  // twitterHandle: '@ilcorrierediqui', // ← optional
  defaultImage: DEFAULT_SOCIAL_IMAGE,
  locale: 'it_IT',
})
