// Reading the files of content/, for the tests and for `verify:deploy`. Only the reading is shared: what is expected
// of these files is written where it is checked.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import matter from 'gray-matter'

const CONTENT = fileURLToPath(new URL('../content', import.meta.url))
const NEWS = join(CONTENT, 'news')

/** The names of the files of the articles in content/news, in alphabetical order. */
export function articleFiles(): string[] {
  return readdirSync(NEWS, 'utf-8').filter(file => file.endsWith('.md')).sort()
}

/** The address of the page of an article, from the name of its file. */
export const articleAddress = (file: string) => `/news/${file.slice(0, -'.md'.length)}`

/** The frontmatter and the Markdown text of an article. One at a time: a badly written one fails only the caller that reads it. */
export function readArticle(file: string) {
  const { data, content: body } = matter(readFileSync(join(NEWS, file), 'utf-8'))
  return { data, body }
}

/** A file of content/pages, like `about`: its text and the values written in it. */
export function readPageFile(name: string) {
  const source = readFileSync(join(CONTENT, 'pages', `${name}.yml`), 'utf-8')
  // gray-matter reads only the YAML between `---`: with the delimiters it reads the whole file, with no other library.
  const { data } = matter(`---\n${source}\n---`)
  return { source, data }
}
