// The RSS 2.0 feed of the Articoli. Pure, so it is unit-tested (tests/unit/rss.test.ts);
// the route that serves it is server/routes/rss.xml.ts.

/** How many Articoli the feed lists, newest first. */
export const ARTICLES_IN_FEED = 20

/** The address of the feed, from the site root. */
export const FEED_PATH = '/rss.xml'

export interface FeedArticle {
  title: string
  description: string
  /** What the page of the Articolo is looked up by, like `news/my-article`: its address without the first `/`. */
  stem: string
  /** `YYYY-MM-DD`, as in the frontmatter. */
  date: string
  /** The Firma. */
  firma: string
  /** The name of the Sezione for the reader, like `Attualità`. */
  sezione: string
}

export interface FeedOptions {
  /** The origin of the site, without a trailing slash. */
  siteUrl: string
  title: string
  description: string
  articles: FeedArticle[]
}

/** Escapes text for XML, and drops the control characters that XML 1.0 does not allow at all. */
export function escapeXml(text: string): string {
  return text
    // eslint-disable-next-line no-control-regex -- on purpose: these characters make the whole feed invalid
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

/** The RFC 822 date that RSS asks for, from a `YYYY-MM-DD` day: midnight UTC. */
export function rfc822(day: string): string {
  return new Date(`${day}T00:00:00Z`).toUTCString()
}

/** Newest first; on the same day by `stem`, so that the same Articoli always give the same file. */
function newestFirst(a: FeedArticle, b: FeedArticle): number {
  return b.date.localeCompare(a.date) || a.stem.localeCompare(b.stem)
}

export function buildRss({ siteUrl, title, description, articles }: FeedOptions): string {
  const listed = [...articles].sort(newestFirst).slice(0, ARTICLES_IN_FEED)
  const items = listed.map(article => [
    '    <item>',
    `      <title>${escapeXml(article.title)}</title>`,
    `      <link>${escapeXml(`${siteUrl}/${article.stem}`)}</link>`,
    `      <description>${escapeXml(article.description)}</description>`,
    `      <pubDate>${rfc822(article.date)}</pubDate>`,
    // The stem, not the address: it does not change with the domain or with the form of the address.
    `      <guid isPermaLink="false">${escapeXml(article.stem)}</guid>`,
    `      <dc:creator>${escapeXml(article.firma)}</dc:creator>`,
    `      <category>${escapeXml(article.sezione)}</category>`,
    '    </item>',
  ].join('\n'))
  // The day of the newest Articolo and not the time of the build: the same Articoli give the same file.
  const lastBuildDate = listed[0] ? [`    <lastBuildDate>${rfc822(listed[0].date)}</lastBuildDate>`] : []

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">',
    '  <channel>',
    `    <title>${escapeXml(title)}</title>`,
    `    <link>${escapeXml(siteUrl)}</link>`,
    `    <description>${escapeXml(description)}</description>`,
    '    <language>it</language>',
    ...lastBuildDate,
    `    <atom:link href="${escapeXml(`${siteUrl}${FEED_PATH}`)}" rel="self" type="application/rss+xml"/>`,
    ...items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n')
}
