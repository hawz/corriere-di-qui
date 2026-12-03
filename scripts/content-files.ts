// Reading the files of content/, for the tests and for `verify:deploy`. Only the reading is shared: what is expected
// of these files is written where it is checked.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import matter from 'gray-matter'

const CONTENT = fileURLToPath(new URL('../content', import.meta.url))

/** The Articoli of content/news, by file name: `path` is the address of the page, `body` the Markdown text. */
export function readArticles() {
  const news = join(CONTENT, 'news')
  return readdirSync(news, 'utf-8')
    .filter(file => file.endsWith('.md'))
    .sort()
    .map((file) => {
      const { data, content: body } = matter(readFileSync(join(news, file), 'utf-8'))
      return { file, path: `/news/${file.slice(0, -'.md'.length)}`, data, body }
    })
}

/** A file of content/pages, like `about`: its text and the values written in it. */
export function readPageFile(name: string) {
  const source = readFileSync(join(CONTENT, 'pages', `${name}.yml`), 'utf-8')
  // gray-matter reads only the YAML between `---`: with the delimiters it reads the whole file, with no other library.
  const { data } = matter(`---\n${source}\n---`)
  return { source, data }
}
