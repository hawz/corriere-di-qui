// The comparison between a page of the site and the same page of the local build.
import { type PageImage, type PageImages, SOCIAL_METAS } from './html.ts'

/** How many differing addresses are listed, not to fill the screen when the whole page differs. */
const MAX_LISTED = 3

const line = ({ attribute, address, descriptor }: PageImage) =>
  [attribute, address, descriptor].filter(Boolean).join(' ')

/** The differences and the missing metas, one message each. */
export function comparePages(local: PageImages, remote: PageImages): string[] {
  const problems: string[] = []
  const expected = local.images.map(line)
  const actual = remote.images.map(line)
  if (expected.join('\n') !== actual.join('\n')) {
    const differences = [
      ...list('solo nella build', without(expected, actual)),
      ...list('solo sul sito', without(actual, expected)),
    ]
    problems.push(differences.length
      ? ['le immagini non coincidono con la build locale', ...differences].join('\n')
      : 'le immagini non coincidono con la build locale: stessi indirizzi, in un ordine diverso')
  }
  for (const meta of SOCIAL_METAS) {
    const [built, published] = [local.metas[meta], remote.metas[meta]]
    if (!built && !published) problems.push(`manca il meta ${meta}`)
    else if (built !== published) {
      problems.push([
        `${meta} non coincide con la build locale`,
        `  nella build: ${built ?? 'manca'}`,
        `  sul sito: ${published ?? 'manca'}`,
      ].join('\n'))
    }
  }
  return problems
}

/** The addresses with /_ipx/, the @nuxt/image fallback that does not exist on the published site. */
export function ipxProblems(html: string, { images, metas }: PageImages): string[] {
  const addresses = [...images.map(image => image.address), ...Object.values(metas)]
  const found = [...new Set(addresses.filter(address => address?.includes('/_ipx/')))]
  if (found.length) return found.map(address => `indirizzo con /_ipx/: ${address}`)
  return html.includes('/_ipx/') ? ['l’HTML contiene /_ipx/'] : []
}

/** The items of `lines` with no counterpart in `others`, counting duplicates. */
function without(lines: string[], others: string[]): string[] {
  const left = [...others]
  return lines.filter((item) => {
    const index = left.indexOf(item)
    if (index === -1) return true
    left.splice(index, 1)
    return false
  })
}

function list(title: string, lines: string[]): string[] {
  const listed = lines.slice(0, MAX_LISTED).map(item => `  ${title}: ${item}`)
  const others = lines.length - MAX_LISTED
  return others > 0 ? [...listed, `  ${title}: altri ${others}`] : listed
}
