// npm run verify:deploy -- <url>
// Verifies a published site (a Netlify preview or production) by comparing it with the local build:
// run `npm run generate` first, on the same commit as the site. How the images look is checked by eye.
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { generatedPageFile } from '../app/utils/path.ts'
import { STATIC_PAGES } from '../app/utils/staticPages.ts'
import { articleAddress, articleFiles } from './content-files.ts'
import { verifyDeploy } from './verify-deploy/verify.ts'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const BUILD = join(ROOT, '.output/public')
const PUBLIC = join(ROOT, 'public')

/** Stops at once, with a message: something needed to start is missing. */
function stop(message: string): never {
  console.error(message)
  process.exit(2)
}

/** The address of the site to verify. A path would be ignored, so it is refused. */
function readSiteUrl(argument = ''): string {
  const url = URL.canParse(argument) ? new URL(argument) : undefined
  if (!url || !/^https?:$/.test(url.protocol) || url.pathname !== '/' || url.search || url.hash) {
    stop('Uso: npm run verify:deploy -- <url>, per esempio https://corriere-di-qui.netlify.app (senza percorso)')
  }
  return url.origin
}

/** The content of a file inside `directory`, if it is there. */
function readInside(directory: string, path: string): Buffer | undefined {
  const file = join(directory, path)
  if (relative(directory, file).split(sep)[0] === '..') return undefined
  return statSync(file, { throwIfNoEntry: false })?.isFile() ? readFileSync(file) : undefined
}

const siteUrl = readSiteUrl(process.argv[2])
if (!existsSync(join(BUILD, 'index.html'))) stop('Manca la build locale in .output/public: esegui prima npm run generate')

const pages = [...STATIC_PAGES.map(page => page.path), ...articleFiles().map(articleAddress)]

console.log(`Verifico ${siteUrl} con la build locale in .output/public\n`)

const { problems, checkedPages, imageAddresses, socialImages } = await verifyDeploy({
  siteUrl,
  pages,
  readBuildPage: path => readInside(BUILD, generatedPageFile(path))?.toString('utf-8'),
  readPublicFile: path => readInside(PUBLIC, path),
  fetch,
})

for (const { page, message } of problems) console.error(`✗ ${page}: ${message}`)

console.log(`${problems.length ? '\n' : ''}Controllate ${checkedPages} pagine, ${imageAddresses} indirizzi di immagini e ${socialImages} immagini per i social.`)
if (problems.length) {
  console.error(`Problemi: ${problems.length}.`)
  // No `process.exit`: the output still queued would be cut off.
  process.exitCode = 1
}
else {
  console.log('Nessun problema. La resa delle immagini va comunque guardata a occhio.')
}
