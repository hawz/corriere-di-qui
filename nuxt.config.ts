// nuxt.config.ts
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },

  modules: [
    '@nuxt/content',
    '@nuxt/eslint',
    '@nuxt/image',
    '@nuxtjs/tailwindcss',
  ],

  // The image addresses exist only on Netlify: a build served locally without `netlify dev` does not show them.
  image: {
    // Fixed: without it, outside Netlify (CI and local builds) the module would use ipx and write other addresses.
    provider: 'netlifyImageCdn',
    // The only place where WebP is written; only the social image asks for another format, in usePageSeo.
    // Without it, the CDN would give the original PNG to whoever asks with `Accept: */*`.
    // The types of the module do not include `modifiers`, which works anyway: the tests on the generated site check it.
    // @ts-expect-error If the types catch up, the type check reports that this line must go.
    netlifyImageCdn: { modifiers: { format: 'webp' } },
  },

  // `npm run dev` does not have the Netlify CDN: ipx resizes the images locally, without changing their format.
  $development: {
    image: { provider: 'ipx' },
  },

  runtimeConfig: {
    public: {
      // The only place where the address of the site is written. NUXT_PUBLIC_SITE_URL replaces it.
      siteUrl: 'https://corriere-di-qui.netlify.app',
    },
  },

  nitro: {
    prerender: {
      // `news/<slug>.html` instead of `news/<slug>/index.html`: Netlify serves `/news/<slug>` with 200, while it answers
      // 301 to `/news/<slug>/` when the page is a folder. Sitemap, canonical and feed use the form without the slash.
      autoSubfolderIndex: false,
      // No page links to them, so the crawler of the build would not find them.
      routes: ['/sitemap.xml', '/robots.txt', '/rss.xml'],
    },
  },

  content: {
    // The built-in SQLite of Node (>= 22.5, `.nvmrc` has 24) instead of better-sqlite3, a native module to compile on
    // every machine and on Netlify. The option is still `experimental` in @nuxt/content.
    experimental: { sqliteConnector: 'native' },
    renderer: {
      // The headings keep their id, but the text does not become a link that takes the style of the article links.
      anchorLinks: false,
    },
    build: {
      markdown: {
        highlight: {
          theme: 'github-light',
        },
      },
    },
  },

  app: {
    head: {
      htmlAttrs: { lang: 'it' },
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1',
      link: [
        {
          rel: 'preconnect',
          href: 'https://fonts.googleapis.com',
        },
        {
          rel: 'preconnect',
          href: 'https://fonts.gstatic.com',
          crossorigin: '',
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400;1,700&family=Source+Serif+4:ital,wght@0,300;0,400;0,600;1,300;1,400&family=Inter:wght@300;400;500&display=swap',
        },
      ],
    },
  },
})
