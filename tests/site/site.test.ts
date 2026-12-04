import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { beforeAll, describe, expect, it } from 'vitest'
import { generatedPageFile } from '../../app/utils/path'
import { SECTIONS } from '../../app/utils/sections'
import { articleAddress, articleFiles, readArticle, readPageFile } from '../../scripts/content-files'

const OUTPUT = fileURLToPath(new URL('../../.output/public', import.meta.url))
const STATIC_PAGES = ['/', '/news', '/about', '/pubblicita']
const CLASSIFIEDS_PAGE = '/pubblicita'
const DEFAULT_SOCIAL_IMAGE = '/images/og-default.png'
const MONTHS = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno',
  'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre']

const articles = articleFiles().map((file) => {
  const { data } = readArticle(file)
  return {
    path: articleAddress(file),
    title: String(data.title),
    description: String(data.description),
    date: String(data.date),
    firma: String(data.firma),
    sezione: SECTIONS.find(section => section.slug === data.sezione)?.label,
    image: data.image as string | undefined,
  }
})

const ALL_PAGES = [...STATIC_PAGES, ...articles.map(a => a.path)]

const newsPage = readPageFile('news').data as { title: string, hero: { subheading: string } }
const aboutPage = readPageFile('about').data as { hero: { image: string } }

const read = (file: string) => readFileSync(join(OUTPUT, file), 'utf-8')
const pageFile = generatedPageFile
// The header and the footer of a generated page, with the name of the tag as the first group.
const HEADER_OR_FOOTER = /<(header|footer)\b.*?<\/\1>/gs
const blockOf = (path: string, tag: 'header' | 'footer') =>
  [...read(pageFile(path)).matchAll(HEADER_OR_FOOTER)].find(([, name]) => name === tag)?.[0] ?? ''
// Menu and footer repeat the section names: `bodyOf` removes them and leaves the body of the page.
const bodyOf = (path: string) => read(pageFile(path)).replace(HEADER_OR_FOOTER, '')

const imagesOf = (path: string) => read(pageFile(path)).match(/<img\b[^>]*>/g) ?? []
const attributeOf = (tag: string, name: string) =>
  tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1]?.replaceAll('&amp;', '&') ?? ''
const candidatesOf = (tag: string) => attributeOf(tag, 'srcset').split(', ').map((candidate) => {
  const [address = '', descriptor] = candidate.split(' ')
  return { address, descriptor }
})
// All the addresses the browser can choose from: `src` and every `srcset` entry.
const addressesOf = (tag: string) =>
  [attributeOf(tag, 'src'), ...candidatesOf(tag).map(candidate => candidate.address)].filter(Boolean)
// A Netlify Image CDN address says which file it serves, in which format (`fm`) and at which width (`w`).
const cdnRequest = (address: string) => {
  const [endpoint, query] = address.split('?')
  return { endpoint, ...Object.fromEntries(new URLSearchParams(query)) } as Record<string, string | undefined>
}
// The original files that the images of a page request from the CDN.
const originalsOf = (path: string) => [...new Set(imagesOf(path).map(tag => cdnRequest(attributeOf(tag, 'src')).url))]

// A value of an XML file as written in the text: the five special characters become the real ones again.
const unescapeXml = (text: string) =>
  text.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, '\'').replace(/&amp;/g, '&')
const tagOf = (xml: string, tag: string) => unescapeXml(xml.match(new RegExp(`<${tag}(?: [^>]*)?>(.*?)</${tag}>`, 's'))?.[1] ?? '')
// The number of articles in the feed is a rule of the feed: here it is written independently.
const ARTICLES_IN_FEED = 20

const expectedSections = SECTIONS.filter(section => articles.some(article => article.sezione === section.label))

describe('generated site', () => {
  // The site address comes from robots.txt: the test checks that the rest uses the same one, without repeating it.
  let siteUrl: string
  let entries: { loc: string, lastmod?: string }[]

  beforeAll(() => {
    expect(existsSync(OUTPUT), 'manca .output/public: esegui prima npm run generate').toBe(true)
    siteUrl = read('robots.txt').match(/^Sitemap: (https:\/\/\S+)\/sitemap\.xml$/m)?.[1] ?? ''
    entries = [...read('sitemap.xml').matchAll(/<url>(.*?)<\/url>/gs)].map(([, block]) => ({
      loc: block?.match(/<loc>(.*?)<\/loc>/)?.[1] ?? '',
      lastmod: block?.match(/<lastmod>(.*?)<\/lastmod>/)?.[1],
    }))
  })

  it('robots.txt points to the sitemap with an absolute address', () => {
    expect(siteUrl).not.toBe('')
  })

  it('the sitemap lists the static pages and every article, and nothing else', () => {
    const expected = ALL_PAGES.map(path => `${siteUrl}${path}`)
    expect(entries.map(e => e.loc).sort()).toEqual(expected.sort())
  })

  it('every address of the sitemap has a generated page', () => {
    expect(entries).not.toEqual([])
    const missing = entries.map(e => e.loc.replace(siteUrl, '')).filter(path => !existsSync(join(OUTPUT, pageFile(path))))
    expect(missing).toEqual([])
  })

  it('the date of every article is its lastmod', () => {
    const lastmod = Object.fromEntries(entries.map(e => [e.loc, e.lastmod]))
    expect(articles).not.toEqual([])
    for (const { path, date } of articles) expect(lastmod[`${siteUrl}${path}`], path).toBe(date)
  })

  it.each(articles)('$path has its page, with the canonical address of the site', ({ path }) => {
    expect(read(pageFile(path))).toContain(`<link rel="canonical" href="${siteUrl}${path}">`)
  })

  // Netlify serves the page `x.html` with 200 on `/x`, and redirects `/x/` to `/x`: sitemap and canonical use the form
  // without `/` (#19).
  it('the canonical of every page is its address in the sitemap (the home, without the final `/`)', () => {
    const canonicals = ALL_PAGES.map(path => ({
      path,
      canonical: read(pageFile(path)).match(/<link rel="canonical" href="([^"]*)">/)?.[1],
      loc: `${siteUrl}${path}`,
    }))
    for (const { path, canonical, loc } of canonicals) {
      expect(canonical, path).toBe(path === '/' ? siteUrl : loc)
      expect(entries.map(e => e.loc), path).toContain(loc)
    }
  })

  it('no page is a folder with index.html: Netlify would redirect it to the final `/`', () => {
    const folders = ALL_PAGES.filter(path => path !== '/' && existsSync(join(OUTPUT, path, 'index.html')))
    expect(folders).toEqual([])
  })

  it.each(articles)('$path names the byline in its metadata', ({ path, firma }) => {
    expect(read(pageFile(path))).toContain(`<meta property="article:author" content="${firma}">`)
  })

  it.each(articles)('$path shows the name of its section', ({ path, sezione }) => {
    expect(sezione, 'Sezione non in elenco').toBeDefined()
    expect(bodyOf(path)).toMatch(new RegExp(`>\\s*${sezione}\\s*<`))
  })

  // The expected text is written here on its own, without `formatDate`. The byline followed by the date is only in the
  // row under the description: the date alone also appears in the row above the title.
  it.each(articles)('$path shows the byline and the date together', ({ path, firma, date }) => {
    const text = bodyOf(path).replace(/<!--.*?-->/gs, '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')
    const [year, month, day] = date.split('-').map(Number)
    expect(text).toContain(`${firma} ${day} ${MONTHS[month! - 1]} ${year}`)
  })

  // A link around the text would take the look of the links of the article: red and underlined.
  it('the article subheadings have their id and are not links to themselves', () => {
    const headings = articles.flatMap(({ path }) =>
      [...bodyOf(path).matchAll(/<h[2-6]\b[^>]*>.*?<\/h[2-6]>/gs)].map(([html]) => ({ path, html })))
    expect(headings).not.toEqual([])
    for (const { path, html } of headings) {
      expect(html, path).toMatch(/^<h[2-6]\b[^>]*\sid="[^"]+"/)
      expect(html, path).not.toMatch(/<a\b[^>]*\shref="#/)
    }
  })

  it('the heading of /news shows the title and subtitle of news.yml', () => {
    const html = read(pageFile('/news'))
    expect(html).toMatch(new RegExp(`<h2\\b[^>]*>\\s*${newsPage.title}\\s*</h2>`))
    expect(html).toMatch(new RegExp(`<p\\b[^>]*>\\s*${newsPage.hero.subheading}\\s*</p>`))
  })

  it('the description of /news is the subtitle of news.yml', () => {
    expect(read(pageFile('/news'))).toContain(`<meta name="description" content="${newsPage.hero.subheading}">`)
  })

  // The phone menu appears only on tap, so it is not in the generated pages.
  it.each(STATIC_PAGES)('menu and footer of %s offer only the sections with at least one article', (path) => {
    for (const tag of ['header', 'footer'] as const) {
      const links = [...blockOf(path, tag).matchAll(/href="\/news\?sezione=([^"]+)"/g)].map(([, slug]) => slug)
      expect(links, tag).toEqual(expectedSections.map(section => section.slug))
    }
  })

  // The browser writes today's date after mount: in the HTML it would be the day of the build.
  it.each(ALL_PAGES)('the header of %s contains no date', (path) => {
    expect(blockOf(path, 'header')).not.toMatch(/\d{1,2} (gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre) \d{4}/)
  })

  it('the filter of /news offers only the sections with at least one article', () => {
    const buttons = [...bodyOf('/news').matchAll(/<button\b[^>]*>(.*?)<\/button>/gs)]
      .map(([, text]) => text?.replace(/<!--.*?-->/g, '').trim())
    expect(buttons).toEqual(['Tutti', ...expectedSections.map(section => section.label)])
  })

  // The home has room for 7 different articles: the lead, three in the column and three in the grid.
  it('the home leads to all the newest articles', () => {
    const newest = [...articles].sort((a, b) => b.date.localeCompare(a.date))
    // If the eighth has the same date as those before, which ones get in is not set: only the certain ones are checked.
    const mustAppear = newest.filter(article => article.date > (newest[7]?.date ?? ''))
    expect(mustAppear).not.toEqual([])
    expect(mustAppear.map(a => a.path).filter(path => !bodyOf('/').includes(`href="${path}"`))).toEqual([])
  })

  // With no predictions in oroscopo.yml the home has no box of the horoscope.
  const predictions = (readPageFile('oroscopo').data as { previsioni: string[] | null }).previsioni ?? []
  const horoscopeBox = () => bodyOf('/').match(/<section\b[^>]*\saria-label="Oroscopo".*?<\/section>/s)

  it('the home has the horoscope between the lead block and the grid, only if there are predictions', () => {
    const box = horoscopeBox()
    if (!predictions.length) {
      expect(box).toBeNull()
      return
    }
    expect(box).not.toBeNull()
    const leadBlockEnd = bodyOf('/').indexOf('</aside>')
    expect(box!.index).toBeGreaterThan(leadBlockEnd)
    // The cards of the grid are links: none comes before the box.
    expect(bodyOf('/').slice(leadBlockEnd, box!.index)).not.toContain('<a ')
  })

  // A sign and a prediction drawn during the build would be the same for every reader: the browser draws them.
  it.runIf(predictions.length)('the box of the horoscope has only its label in the generated page', () => {
    const text = horoscopeBox()?.[0].replace(/<!--.*?-->/gs, '').replace(/<[^>]*>/g, '').trim()
    expect(text).toBe('⚑ Oroscopo')
  })

  it('only the home has the horoscope', () => {
    const others = ALL_PAGES.filter(path => path !== '/')
    expect(others.filter(path => bodyOf(path).includes('aria-label="Oroscopo"'))).toEqual([])
  })

  // The static 404 is an empty shell: the browser draws the footer, and it must be checked there.
  it.each(ALL_PAGES)('the footer of %s warns that everything is made up', (path) => {
    expect(blockOf(path, 'footer')).toContain('Giornale satirico: fatti, nomi e firme sono inventati')
  })

  it.each(ALL_PAGES)('%s cites no court registration', (path) => {
    expect(read(pageFile(path))).not.toContain('Reg. Trib.')
  })

  it('on /about the newsroom has a "Direttore", not a "Direttore responsabile"', () => {
    expect(bodyOf('/about')).toMatch(/>\s*Direttore\b/)
    expect(read(pageFile('/about'))).not.toContain('Direttore responsabile')
  })

  // The domain of the newspaper receives no mail: the page must not invite anyone to write.
  it('/about has no "Scrivici" block and no email address', () => {
    expect(read(pageFile('/about'))).not.toMatch(/Scrivici|mailto:|redazione@/)
    expect(bodyOf('/about')).not.toMatch(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i)
  })

  it('the images of all pages go through the Netlify Image CDN in WebP', () => {
    const addresses = ALL_PAGES.flatMap(path =>
      imagesOf(path).flatMap(addressesOf).map(address => ({ path, address })))
    expect(addresses).not.toEqual([])
    for (const { path, address } of addresses) {
      expect(cdnRequest(address), `${path}: ${address}`).toMatchObject({ endpoint: '/.netlify/images', fm: 'webp' })
    }
  })

  it.each(articles)('$path shows the image of its article', ({ path, image }) => {
    if (image) expect(originalsOf(path)).toContain(image)
  })

  it('/about shows the image of about.yml, /news those of all the articles', () => {
    expect(originalsOf('/about')).toEqual([aboutPage.hero.image])
    expect(originalsOf('/news').sort()).toEqual(articles.flatMap(a => a.image ?? []).sort())
  })

  it('the home shows the images of the articles', () => {
    expect(originalsOf('/')).not.toEqual([])
    for (const original of originalsOf('/')) expect(articles.map(a => a.image)).toContain(original)
  })

  // With `sizes` the browser chooses among several widths. A form like `100vw md:304px` also generates 1 and 2 px ones.
  it('every image has a sizes and offers only real widths', () => {
    const images = ALL_PAGES.flatMap(path => imagesOf(path).map(tag => ({ path, tag })))
    expect(images).not.toEqual([])
    for (const { path, tag } of images) {
      expect(attributeOf(tag, 'sizes'), `${path}: ${tag}`).not.toBe('')
      for (const { address, descriptor } of candidatesOf(tag)) {
        const width = Number(cdnRequest(address).w)
        expect(descriptor, `${path}: ${address}`).toBe(`${width}w`)
        expect(width, `${path}: ${address}`).toBeGreaterThan(2)
      }
    }
  })

  const socialImages = [
    // The pages without an image of their own use the default one.
    { path: '/', image: DEFAULT_SOCIAL_IMAGE },
    { path: '/news', image: DEFAULT_SOCIAL_IMAGE },
    { path: '/about', image: aboutPage.hero.image },
    { path: CLASSIFIEDS_PAGE, image: DEFAULT_SOCIAL_IMAGE },
    ...articles.map(({ path, image }) => ({ path, image: image ?? DEFAULT_SOCIAL_IMAGE })),
  ]

  // Social networks do not guarantee WebP: for them the CDN generates a JPEG.
  it.each(socialImages)('$path offers social networks a JPEG 1200 px wide, with an absolute address', ({ path, image }) => {
    const html = read(pageFile(path))
    for (const meta of ['property="og:image"', 'name="twitter:image"']) {
      const address = attributeOf(html.match(new RegExp(`<meta ${meta}[^>]*>`))?.[0] ?? '', 'content')
      expect(address.startsWith(`${siteUrl}/`), `${meta}: ${address}`).toBe(true)
      expect(cdnRequest(address.slice(siteUrl.length)), meta)
        .toEqual({ endpoint: '/.netlify/images', fm: 'jpg', w: '1200', url: image })
    }
  })

  // ipx is the @nuxt/image fallback outside Netlify: on the published site those addresses do not exist.
  it('no _ipx address is left in the generated site', () => {
    const files = readdirSync(OUTPUT, { recursive: true, encoding: 'utf-8' })
    expect(files.filter(file => file.includes('_ipx'))).toEqual([])
    const pages = files.filter(file => /\.(html|json)$/.test(file))
    expect(pages).not.toEqual([])
    expect(pages.filter(file => read(file).includes('/_ipx/'))).toEqual([])
  })

  // The positions of the classifieds are in the generated page, empty: the browser fills them after mount, so they do not
  // move the page and are not the same for every reader.
  const positionsOf = (path: string) =>
    [...read(pageFile(path)).matchAll(/\sdata-classified="([^"]+)"/g)].map(([, position]) => position)
  const EARS = ['ear-left', 'ear-right']

  it.each([
    { path: '/', positions: [...EARS, 'home-strip', 'home-column', 'home-grid', 'footer'] },
    { path: '/news', positions: [...EARS, 'news-strip', 'news-grid', 'footer'] },
    { path: '/about', positions: [...EARS, 'footer'] },
    ...articles.map(({ path }) => ({ path, positions: [...EARS, 'article-text', 'article-end', 'footer'] })),
  ])('$path has the positions of its classifieds', ({ path, positions }) => {
    expect(positionsOf(path).sort()).toEqual([...positions].sort())
  })

  const { inserzioni } = readPageFile('inserzioni').data as { inserzioni: { nome: string }[] }
  // The data of the page travel in a <script>: only what the reader can see counts.
  const markupOf = (path: string) => read(pageFile(path)).replace(/<script\b.*?<\/script>/gs, '')

  it.each(ALL_PAGES)('%s names no classified and links to none: they are drawn in the browser', (path) => {
    expect(inserzioni).not.toEqual([])
    expect(inserzioni.filter(({ nome }) => markupOf(path).includes(nome))).toEqual([])
    expect(markupOf(path)).not.toContain(`href="${CLASSIFIEDS_PAGE}"`)
  })

  it('/pubblicita has no classified, no form and no address to write to', () => {
    expect(positionsOf(CLASSIFIEDS_PAGE)).toEqual([])
    expect(markupOf(CLASSIFIEDS_PAGE)).not.toMatch(/<(form|input|textarea|select)\b|mailto:/)
    expect(bodyOf(CLASSIFIEDS_PAGE)).not.toMatch(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i)
  })

  it('/pubblicita says that no space is sold and no contact is collected', () => {
    expect(bodyOf(CLASSIFIEDS_PAGE)).toContain('non vendiamo spazi veri e non raccogliamo contatti')
  })

  it('menu and footer do not offer /pubblicita', () => {
    for (const tag of ['header', 'footer'] as const) expect(blockOf('/', tag)).not.toContain(`href="${CLASSIFIEDS_PAGE}"`)
  })

  it('the 404 page exists', () => {
    expect(existsSync(join(OUTPUT, '404.html'))).toBe(true)
  })
  describe('RSS feed', () => {
    const FEED = '/rss.xml'
    let feed: string
    let items: string[]

    beforeAll(() => {
      feed = read('rss.xml')
      items = [...feed.matchAll(/<item>(.*?)<\/item>/gs)].map(([, block]) => block ?? '')
    })

    // The order is newest first; on the same date, by address.
    const expectedArticles = () =>
      [...articles].sort((a, b) => b.date.localeCompare(a.date) || a.path.localeCompare(b.path)).slice(0, ARTICLES_IN_FEED)

    it('has the title of the newspaper and, as description, the motto with the satire warning', () => {
      const channel = feed.replace(/<item>.*<\/item>/s, '')
      expect(tagOf(channel, 'title')).toBe('Il Corriere di Qui')
      expect(tagOf(channel, 'link')).toBe(siteUrl)
      expect(tagOf(channel, 'description')).toBe(
        'Tutte le notizie che contano. E anche quelle che non contano. Giornale satirico: fatti, nomi e firme sono inventati.')
      expect(tagOf(channel, 'language')).toBe('it')
    })

    it('points to itself with its own address', () => {
      expect(feed).toContain(`<atom:link href="${siteUrl}${FEED}" rel="self" type="application/rss+xml"/>`)
    })

    it('has an item for each of the latest articles, newest first', () => {
      expect(items).toHaveLength(expectedArticles().length)
      expect(items.map(item => tagOf(item, 'guid'))).toEqual(expectedArticles().map(article => article.path.slice(1)))
    })

    it('every item has the title, description, date, byline and section of the article', () => {
      for (const [index, article] of expectedArticles().entries()) {
        const item = items[index] ?? ''
        expect(tagOf(item, 'title'), article.path).toBe(article.title)
        expect(tagOf(item, 'description'), article.path).toBe(article.description)
        expect(tagOf(item, 'pubDate'), article.path).toBe(new Date(`${article.date}T00:00:00Z`).toUTCString())
        expect(tagOf(item, 'dc:creator'), article.path).toBe(article.firma)
        expect(tagOf(item, 'category'), article.path).toBe(article.sezione)
      }
    })

    it('the date of the newest article is lastBuildDate', () => {
      expect(tagOf(feed, 'lastBuildDate')).toBe(new Date(`${expectedArticles()[0]?.date}T00:00:00Z`).toUTCString())
    })

    // Feed and sitemap must give the same address: if one changes form (#19), the other follows.
    it('every address of the feed is in the sitemap', () => {
      const links = items.map(item => tagOf(item, 'link'))
      expect(links).not.toEqual([])
      expect(links.filter(link => !entries.some(entry => entry.loc === link))).toEqual([])
    })

    it.each(ALL_PAGES)('%s names the feed in the head', (path) => {
      expect(read(pageFile(path))).toContain(`<link rel="alternate" type="application/rss+xml" title="Il Corriere di Qui" href="${siteUrl}${FEED}">`)
    })

    it.each(ALL_PAGES)('the footer of %s has the link to the feed', (path) => {
      expect(blockOf(path, 'footer')).toMatch(/<a\b[^>]*\shref="\/rss\.xml"[^>]*>\s*Feed RSS\s*<\/a>/)
    })
  })
})
