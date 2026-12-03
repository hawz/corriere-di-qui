// The verification of a published site. Files and network come from outside: so it is tested without network (tests/unit/).
import { withoutTrailingSlash } from '../../app/utils/path.ts'
import { comparePages, ipxProblems } from './compare.ts'
import { decode, type PageImages, readCanonical, readImages } from './html.ts'
import { readImageFile } from '../image-file.ts'
import { type ExpectedImage, responseProblem } from './images.ts'

/** Addresses the site does not have: they must answer 404, among the articles too. */
const MISSING_PAGES = ['/indirizzo-inesistente', '/news/articolo-inesistente']

// The images of the pages are also requested with `Accept: */*`: without `fm=webp` the CDN would give the PNG.
const ACCEPTS = [
  { label: 'con Accept */*', accept: '*/*' },
  { label: 'con l’Accept di un browser', accept: 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8' },
]
/** The User-Agents with which Facebook and Twitter ask for the preview images. */
const SOCIAL_AGENTS = ['facebookexternalhit/1.1', 'Twitterbot/1.0']
const SOCIAL_WIDTH = 1200

/** How many images are checked at once. */
const CONCURRENCY = 6
const TIMEOUT_MS = 30_000

export interface Options {
  /** The address of the site to verify, without a path: a Netlify preview or production. */
  siteUrl: string
  /** The paths of the pages the site must have. Those that only its sitemap lists are checked too. */
  pages: string[]
  /** The HTML of a page in the local build, of the same commit as the site. */
  readBuildPage: (path: string) => string | undefined
  /** A file of public/, by the path the site asks for it with, like /images/foto.webp. */
  readPublicFile: (path: string) => Uint8Array | undefined
  fetch: typeof fetch
}

export interface Problem {
  /** The page, or pages, where it shows up. */
  page: string
  message: string
}

export interface Result {
  problems: Problem[]
  /** How many pages were asked for: those of `pages` and those of the sitemap. */
  checkedPages: number
  /** How many different CDN addresses the page images have. */
  imageAddresses: number
  /** How many different social images the pages point to. */
  socialImages: number
}

type Answer = { response: Response, body: Uint8Array } | { failure: string }

export async function verifyDeploy({ siteUrl, pages, readBuildPage, readPublicFile, fetch }: Options): Promise<Result> {
  const origin = new URL(siteUrl).origin
  const problems: Problem[] = []

  /** The response with its body; if the request fails, the reason. */
  async function request(address: string | URL, headers: Record<string, string> = {}, redirect: RequestInit['redirect'] = 'follow'): Promise<Answer> {
    try {
      const response = await fetch(new URL(address, origin), { headers, redirect, signal: AbortSignal.timeout(TIMEOUT_MS) })
      return { response, body: new Uint8Array(await response.arrayBuffer()) }
    }
    catch (error) {
      return { failure: `richiesta fallita: ${reason(error)}` }
    }
  }

  /** The images of each page read from the site. */
  const published = new Map<string, PageImages>()

  async function checkPage(page: string): Promise<string[]> {
    const local = readBuildPage(page)
    const found = local === undefined ? ['manca nella build locale: esegui di nuovo npm run generate'] : []
    // A page must answer at its own address: the sitemap and the canonical must not point at a redirect.
    const result = await request(page, {}, 'manual')
    if ('failure' in result) return [...found, result.failure]
    const { response, body } = result
    const unanswered = statusProblem(response)
    if (unanswered) return [...found, unanswered]
    const html = new TextDecoder().decode(body)
    const images = readImages(html)
    published.set(page, images)
    return [...found, ...canonicalProblems(page, html), ...ipxProblems(html, images), ...(local === undefined ? [] : comparePages(readImages(local), images))]
  }

  /** The canonical of a page must be its address in the sitemap. */
  function canonicalProblems(page: string, html: string): string[] {
    // An unusable sitemap is already a problem: without it there is nothing to compare with.
    if (!sitemap.size) return []
    const listed = sitemap.get(page)
    if (!listed) return ['non è in sitemap']
    const canonical = readCanonical(html)
    if (!canonical) return ['manca il canonico']
    // `https://site` and `https://site/` are the same address: only the home may differ by the slash.
    const same = page === '/' ? withoutTrailingSlash(canonical) === withoutTrailingSlash(listed) : canonical === listed
    return same ? [] : [`il canonico ${canonical} non coincide con l’indirizzo in sitemap ${listed}`]
  }

  /** The addresses of the published sitemap, by path. They name the production site, also on a preview. */
  async function readSitemap(): Promise<Map<string, string>> {
    const path = '/sitemap.xml'
    const xml = await readSiteFile(path)
    if (xml === undefined) return new Map()
    const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/gs)].map(([, loc = '']) => decode(loc.trim()))
    if (!locs.length) problems.push({ page: path, message: 'non contiene nessun indirizzo' })
    problems.push(...locs.filter(loc => !URL.canParse(loc)).map(loc => ({ page: path, message: `indirizzo non valido: ${loc}` })))
    return new Map(locs.filter(loc => URL.canParse(loc)).map(loc => [new URL(loc).pathname, loc]))
  }

  /** Every article of the feed must be at an address of the sitemap. */
  async function checkFeed() {
    const path = '/rss.xml'
    const xml = await readSiteFile(path)
    if (xml === undefined) return
    const items = [...xml.matchAll(/<item>(.*?)<\/item>/gs)].map(([, item = '']) => item)
    if (!items.length) problems.push({ page: path, message: 'non contiene nessun Articolo' })
    const listed = new Set(sitemap.values())
    for (const item of items) {
      const link = item.match(/<link>(.*?)<\/link>/s)?.[1]
      if (link === undefined) {
        problems.push({ page: path, message: 'un Articolo non ha il suo <link>' })
        continue
      }
      const address = decode(link.trim())
      // An unusable sitemap is already a problem: without it every address would be reported.
      if (listed.size && !listed.has(address)) problems.push({ page: path, message: `l’indirizzo ${address} non è in sitemap` })
    }
  }

  /** The text of a file of the site. If it does not answer, that is a problem. */
  async function readSiteFile(path: string): Promise<string | undefined> {
    const result = await request(path, {}, 'manual')
    const unanswered = 'failure' in result ? result.failure : statusProblem(result.response)
    if (unanswered) problems.push({ page: path, message: unanswered })
    else if (!('failure' in result)) return new TextDecoder().decode(result.body)
  }

  /** What is wrong with an answer asked for with `redirect: 'manual'`, if it is not a 200. */
  function statusProblem({ status, headers }: Response): string | undefined {
    if (status === 200) return
    const location = headers.get('location')
    return location
      ? `risponde con stato ${status} verso ${location}, atteso 200 senza reindirizzamenti`
      : `risponde con stato ${status}, atteso 200`
  }

  async function checkMissingPage(page: string): Promise<string[]> {
    const result = await request(page)
    if ('failure' in result) return [result.failure]
    return result.response.status === 404 ? [] : [`risponde con stato ${result.response.status}, atteso 404`]
  }

  /** Asks for an image with certain headers and says what is wrong in the response. */
  async function imageProblem(address: string | URL, headers: Record<string, string>, expected: ExpectedImage) {
    const result = await request(address, headers)
    return 'failure' in result ? result.failure : responseProblem(result.response, result.body, expected)
  }

  /** The width of the public/ file that a CDN address asks for with `url`. */
  function originalWidth(source: string): number | undefined {
    const file = readPublicFile(source)
    return file && readImageFile(file)?.width
  }

  async function checkPageImage(address: string): Promise<string[]> {
    const query = new URL(address, origin).searchParams
    const source = query.get('url') ?? ''
    const available = originalWidth(source)
    if (!available) return [`${address}: il file public${source} non c’è`]
    // The CDN does not upscale.
    const width = Math.min(Number(query.get('w') ?? available), available)
    const found: string[] = []
    for (const { label, accept } of ACCEPTS) {
      const problem = await imageProblem(address, { Accept: accept }, { contentType: 'image/webp', format: 'webp', width })
      if (problem) found.push(`${address} ${label}: ${problem}`)
    }
    return found
  }

  async function checkSocialImage(address: string): Promise<string[]> {
    if (!/^https?:\/\//.test(address)) return [`l’immagine per i social non ha un indirizzo assoluto: ${address}`]
    const declared = new URL(address)
    // On a preview the metas point to production: the image is requested from the site being verified.
    const target = new URL(origin)
    target.pathname = declared.pathname
    target.search = declared.search
    const available = originalWidth(declared.searchParams.get('url') ?? '')
    const hint = available && available < SOCIAL_WIDTH
      ? ` (il file in public/ è largo ${available} px e la CDN non ingrandisce)`
      : ''
    const found: string[] = []
    for (const agent of SOCIAL_AGENTS) {
      const problem = await imageProblem(target, { 'User-Agent': agent, 'Accept': '*/*' },
        { contentType: 'image/jpeg', format: 'jpg', width: SOCIAL_WIDTH })
      if (problem) found.push(`${address} con User-Agent ${agent}: ${problem}${hint}`)
    }
    return found
  }

  /** Checks the items a few at a time; the problems stay in the order of the items. */
  async function checkAll<T>(items: T[], pageOf: (item: T) => string, check: (item: T) => Promise<string[]>) {
    const found = await mapInBatches(items, async item =>
      (await check(item)).map(message => ({ page: pageOf(item), message })))
    problems.push(...found.flat())
  }

  const sitemap = await readSitemap()
  // The pages are read one at a time: so `published` and the problems follow their order.
  const allPages = new Set([...pages, ...sitemap.keys()])
  for (const page of allPages) {
    problems.push(...(await checkPage(page)).map(message => ({ page, message })))
  }

  const read = [...published]
  const imageAddresses = groupByAddress(read.flatMap(([page, { images }]) => images
    .filter(({ address }) => isCdnAddress(address, origin))
    .map(({ address }) => ({ page, address }))))
  const socialImages = groupByAddress(read.flatMap(([page, { metas }]) =>
    Object.values(metas).flatMap(address => address ? [{ page, address }] : [])))

  // A comparison between two empty lists always succeeds: this shows if reading the pages no longer finds anything.
  if (read.length && !imageAddresses.length) {
    problems.push({
      page: read.map(([page]) => page).join(', '),
      message: 'nessun indirizzo /.netlify/images nelle immagini delle pagine',
    })
  }

  await checkFeed()
  await checkAll(MISSING_PAGES, page => page, checkMissingPage)
  await checkAll(imageAddresses, ([, pagesOfImage]) => pagesOfImage, ([address]) => checkPageImage(address))
  await checkAll(socialImages, ([, pagesOfImage]) => pagesOfImage, ([address]) => checkSocialImage(address))

  return { problems, checkedPages: allPages.size, imageAddresses: imageAddresses.length, socialImages: socialImages.length }
}

/** Each address only once, with the pages that use it. */
function groupByAddress(uses: { page: string, address: string }[]): [address: string, pages: string][] {
  const pagesOf = new Map<string, Set<string>>()
  for (const { page, address } of uses) pagesOf.set(address, (pagesOf.get(address) ?? new Set()).add(page))
  return [...pagesOf].map(([address, pages]) => [address, [...pages].join(', ')])
}

async function mapInBatches<T, R>(items: T[], map: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = []
  for (let start = 0; start < items.length; start += CONCURRENCY) {
    results.push(...await Promise.all(items.slice(start, start + CONCURRENCY).map(map)))
  }
  return results
}

const isCdnAddress = (address: string, origin: string) => new URL(address, origin).pathname === '/.netlify/images'

// `fetch` only says "fetch failed": the real reason is in the cause.
function reason(error: unknown): string {
  if (!(error instanceof Error)) return String(error)
  return error.cause instanceof Error ? `${error.message} (${error.cause.message})` : error.message
}
