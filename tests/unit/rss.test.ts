import { describe, expect, it } from 'vitest'
import { ARTICLES_IN_FEED, buildRss, escapeXml, type FeedArticle, rfc822 } from '../../app/utils/rss'

const article = (overrides: Partial<FeedArticle> = {}): FeedArticle => ({
  title: 'Un titolo',
  description: 'Una descrizione',
  stem: 'news/un-titolo',
  date: '2026-03-20',
  firma: 'Maddalena Curreli',
  sezione: 'Attualità',
  ...overrides,
})

const feed = (articles: FeedArticle[]) => buildRss({
  siteUrl: 'https://example.test',
  title: 'Il Corriere di Qui',
  description: 'Un motto.',
  articles,
})

/** The text of every `<tag>` in the feed, in order. */
const valuesOf = (xml: string, tag: string) =>
  [...xml.matchAll(new RegExp(`<${tag}(?: [^>]*)?>(.*?)</${tag}>`, 'g'))].map(([, value]) => value)

describe('escapeXml', () => {
  it('escapes the five special characters', () => {
    expect(escapeXml(`Tom & "Jerry" <b>l'amico</b>`)).toBe('Tom &amp; &quot;Jerry&quot; &lt;b&gt;l&apos;amico&lt;/b&gt;')
  })

  it('drops the control characters that XML 1.0 does not allow', () => {
    expect(escapeXml('a\u0000b\u0008c\u000Bd\u001Fe')).toBe('abcde')
  })

  it('keeps tab, line feed and the accented letters', () => {
    expect(escapeXml('città\t\n«sì»')).toBe('città\t\n«sì»')
  })
})

describe('rfc822', () => {
  it('writes a day as midnight UTC', () => {
    expect(rfc822('2026-03-20')).toBe('Fri, 20 Mar 2026 00:00:00 GMT')
  })
})

describe('buildRss', () => {
  it('describes the channel', () => {
    const xml = feed([article()])
    expect(xml).toContain('<rss version="2.0"')
    expect(valuesOf(xml, 'title')[0]).toBe('Il Corriere di Qui')
    expect(xml).toContain('<link>https://example.test</link>')
    expect(xml).toContain('<description>Un motto.</description>')
    expect(xml).toContain('<language>it</language>')
    expect(xml).toContain('<atom:link href="https://example.test/rss.xml" rel="self" type="application/rss+xml"/>')
  })

  it('gives each Articolo its fields', () => {
    const xml = feed([article()])
    expect(valuesOf(xml, 'link')).toEqual(['https://example.test', 'https://example.test/news/un-titolo'])
    expect(xml).toContain('<title>Un titolo</title>')
    expect(xml).toContain('<description>Una descrizione</description>')
    expect(xml).toContain('<pubDate>Fri, 20 Mar 2026 00:00:00 GMT</pubDate>')
    expect(xml).toContain('<dc:creator>Maddalena Curreli</dc:creator>')
    expect(xml).toContain('<category>Attualità</category>')
  })

  it('identifies an Articolo by its stem, not by its address', () => {
    const xml = feed([article()])
    expect(xml).toContain('<guid isPermaLink="false">news/un-titolo</guid>')
    const other = buildRss({ siteUrl: 'https://altro.test', title: 't', description: 'd', articles: [article()] })
    expect(valuesOf(other, 'guid')).toEqual(valuesOf(xml, 'guid'))
  })

  it('escapes what comes from the Articoli', () => {
    const xml = feed([article({ title: 'Tom & Jerry <vs> «Il Sindaco»', firma: 'D\'Alia' })])
    expect(xml).toContain('<title>Tom &amp; Jerry &lt;vs&gt; «Il Sindaco»</title>')
    expect(xml).toContain('<dc:creator>D&apos;Alia</dc:creator>')
  })

  it('lists the newest first, and on the same day by stem', () => {
    const xml = feed([
      article({ stem: 'news/b', date: '2026-03-20' }),
      article({ stem: 'news/vecchio', date: '2026-01-01' }),
      article({ stem: 'news/a', date: '2026-03-20' }),
      article({ stem: 'news/nuovo', date: '2026-04-02' }),
    ])
    expect(valuesOf(xml, 'guid')).toEqual(['news/nuovo', 'news/a', 'news/b', 'news/vecchio'])
  })

  it('gives the same file whatever the order it receives', () => {
    const articles = [article({ stem: 'news/a' }), article({ stem: 'news/b', date: '2026-04-01' })]
    expect(feed(articles)).toBe(feed([...articles].reverse()))
  })

  it(`lists at most ${ARTICLES_IN_FEED} Articoli, the newest`, () => {
    const many = Array.from({ length: ARTICLES_IN_FEED + 5 }, (_, index) =>
      article({ stem: `news/a${index}`, date: `2026-01-${String(index + 1).padStart(2, '0')}` }))
    const guids = valuesOf(feed(many), 'guid')
    expect(guids).toHaveLength(ARTICLES_IN_FEED)
    expect(guids[0]).toBe(`news/a${ARTICLES_IN_FEED + 4}`)
    expect(guids).not.toContain('news/a0')
  })

  it('has the day of the newest Articolo as lastBuildDate', () => {
    const xml = feed([article({ date: '2026-01-01' }), article({ stem: 'news/b', date: '2026-04-02' })])
    expect(xml).toContain('<lastBuildDate>Thu, 02 Apr 2026 00:00:00 GMT</lastBuildDate>')
  })

  it('is a valid feed without Articoli, with no lastBuildDate', () => {
    const xml = feed([])
    expect(xml).not.toContain('<item>')
    expect(xml).not.toContain('lastBuildDate')
    expect(xml).toContain('</channel>')
  })
})
