import { readFileSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { parseMarkdown } from '@nuxtjs/mdc/runtime'
import { articleSchema } from '../../articleSchema'
import { readImageFile } from '../../scripts/image-file'

type Frontmatter = Record<string, unknown>

// The fields that the schema of the articles does not mark as optional, in its order.
const REQUIRED = Object.entries(articleSchema.shape).filter(([, field]) => !field.isOptional()).map(([name]) => name)
// The date has a check of its own: see dateProblem.
const TEXT = REQUIRED.filter(field => field !== 'date')

// The limits on the original images: the Netlify Image CDN does not handle every format, and the files stay in the repo.
// The accepted formats: the type read in the file and the name for the reader.
const FORMATS = new Map([['jpg', 'JPEG'], ['png', 'PNG'], ['webp', 'WebP']])
const MAX_WIDTH = 2000
// 1 MB as the Finder counts it: a million bytes.
const MAX_BYTES = 1_000_000

/** What an article is checked against. */
export interface References {
  publicDir: string
  /** The slugs of the sections. */
  sections: string[]
  /** The names of the newsroom. */
  bylines: string[]
}

/** The problems of the frontmatter of an article, one per item. */
export function validateArticle(data: Frontmatter, { publicDir, sections, bylines }: References): string[] {
  const errors = REQUIRED.filter(field => !data[field]).map(field => `${field}: campo mancante`)
  errors.push(...TEXT.filter(field => data[field] && typeof data[field] !== 'string').map(field => `${field}: deve essere un testo`))
  // The checks on the value apply only to a text: converting a list to text would let it pass.
  const text = (field: string) => typeof data[field] === 'string' ? data[field] : ''
  const [image, section, byline] = [text('image'), text('sezione'), text('firma')]
  if (data.date) {
    const problem = dateProblem(data.date)
    if (problem) errors.push(`date: ${problem}`)
  }
  if (section && !sections.includes(section)) {
    errors.push(`sezione: "${section}" non è nell’elenco delle Sezioni (${sections.join(', ')})`)
  }
  if (byline && !bylines.includes(byline)) {
    errors.push(`firma: "${byline}" non fa parte della Redazione in content/pages/about.yml (${bylines.join(', ')})`)
  }
  if (image) errors.push(...imageProblems(image, publicDir).map(problem => `image: ${problem}`))
  return errors
}

/** The problems of the images placed in the text of an article, one per item. */
export async function validateBodyImages(markdown: string, publicDir: string): Promise<string[]> {
  // The same parser that renders the articles: so every image the reader will see is checked, however it is written.
  const { body } = await parseMarkdown(markdown)
  return imageAddresses(body).flatMap(address =>
    imageProblems(address, publicDir).map(problem => `testo, immagine ${address}: ${problem}`))
}

type MarkdownNode = Awaited<ReturnType<typeof parseMarkdown>>['body']['children'][number]

// The tags that show an image on the site. A <source> counts only for its `srcset`: its `src` is that of a video.
const IMAGE_TAGS = ['img', 'prose-img', 'nuxt-img', 'nuxt-picture']

function imageAddresses(node: MarkdownNode | { type: 'root', children: MarkdownNode[] }): string[] {
  if (node.type !== 'element' && node.type !== 'root') return []
  const own: string[] = []
  if (node.type === 'element') {
    const { src, srcSet } = node.props ?? {}
    if (IMAGE_TAGS.includes(node.tag) && src) own.push(String(src))
    if ([...IMAGE_TAGS, 'source'].includes(node.tag) && srcSet) {
      own.push(...String(srcSet).split(',').flatMap(candidate => candidate.trim().split(/\s+/)[0] || []))
    }
  }
  return [...own, ...(node.children ?? []).flatMap(imageAddresses)]
}

function dateProblem(date: unknown): string | null {
  if (date instanceof Date) return 'va scritta tra virgolette, come "2026-03-20"'
  const text = typeof date === 'string' ? date : JSON.stringify(date)
  // Writing the date back also discards days that do not exist, like February 30.
  const day = new Date(`${text}T00:00:00Z`)
  const isDay = /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(day.getTime()) && day.toISOString().startsWith(text)
  return isDay ? null : `"${text}" non è una data nel formato AAAA-MM-GG`
}

/** The problems of an image, given the path as written in the content, one per item. */
export function imageProblems(image: string, publicDir: string): string[] {
  if (!image.startsWith('/')) return ['deve essere un percorso che inizia con /, come /images/foto.png']
  const path = join(publicDir, image)
  if (relative(publicDir, path).split(sep)[0] === '..') return [`il percorso ${image} esce da public/`]
  const stats = statSync(path, { throwIfNoEntry: false })
  if (!stats?.isFile()) return [`il file public${image} non esiste`]
  const weight = stats.size > MAX_BYTES
    ? [`pesa ${Math.ceil(stats.size / 1000)} KB: il massimo è ${MAX_BYTES / 1000} KB`]
    : []
  return [...weight, ...formatAndWidthProblems(readFileSync(path))].map(problem => `il file public${image} ${problem}`)
}

// Format and width are read from the content of the file: name and extension do not count.
function formatAndWidthProblems(file: Buffer): string[] {
  const allowed = `sono ammessi ${new Intl.ListFormat('it').format(FORMATS.values())}`
  const image = readImageFile(file)
  if (!image) return [`non è un’immagine riconosciuta: ${allowed}`]
  const { format = '', width } = image
  if (!FORMATS.has(format)) return [`è un file ${format.toUpperCase()}: ${allowed}`]
  return width > MAX_WIDTH ? [`è largo ${width} px: il massimo è ${MAX_WIDTH} px`] : []
}

const SIGN_COUNT = 12
// The box of the home grows with the tallest prediction.
const MAX_PREDICTION_LENGTH = 200

/** The problems of content/pages/oroscopo.yml, one per item. */
export function validateHoroscope(data: Frontmatter): string[] {
  const signProblems = listProblems(data, 'segni')
  const count = Array.isArray(data.segni) ? data.segni.length : 0
  if (!signProblems.length && count !== SIGN_COUNT) signProblems.push(`segni: devono essere ${SIGN_COUNT}, sono ${count}`)
  // An empty list of predictions is allowed: it turns the box off.
  return [...signProblems, ...listProblems(data, 'previsioni', MAX_PREDICTION_LENGTH)]
}

// The problems of a list of texts, all different. A key with no entries is null in YAML, and counts as an empty list.
function listProblems(data: Frontmatter, field: string, maxLength = Infinity): string[] {
  if (!(field in data)) return [`${field}: campo mancante`]
  const list = data[field] ?? []
  if (!Array.isArray(list)) return [`${field}: deve essere una lista`]
  return list.flatMap((entry: unknown, index) => {
    if (typeof entry !== 'string' || !entry.trim()) return [`${field}: la voce ${index + 1} deve essere un testo non vuoto`]
    if (list.indexOf(entry) < index) return [`${field}: "${entry}" è ripetuto`]
    const { length } = [...entry]
    return length > maxLength
      ? [`${field}: la voce ${index + 1} è lunga ${length} caratteri: il massimo è ${maxLength}`]
      : []
  })
}
