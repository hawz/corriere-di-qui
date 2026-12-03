import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { DEFAULT_SOCIAL_IMAGE } from '../../app/utils/images'
import { SECTIONS } from '../../app/utils/sections'
import { articleFiles, readArticle, readPageFile } from '../../scripts/content-files'
import { imageProblems, validateArticle, validateBodyImages } from './validators'

const PUBLIC = fileURLToPath(new URL('../../public', import.meta.url))

const { data: about, source: aboutSource } = readPageFile('about')
const newsroom: { name: string }[] = about.team?.items ?? []

const references = {
  publicDir: PUBLIC,
  sections: SECTIONS.map(section => section.slug),
  bylines: newsroom.map(member => member.name),
}

// Il messaggio di errore porta il file e un problema per riga.
const expectNoProblems = (file: string, problems: string[]) =>
  expect(problems, `${file}\n  - ${problems.join('\n  - ')}`).toEqual([])

const articles = articleFiles()

describe('content/pages/about.yml', () => {
  // Il dominio del giornale non ha record DNS, quindi nessun indirizzo su quel dominio riceve posta.
  it('non ha il blocco dei contatti né un indirizzo email', () => {
    expect(about).not.toHaveProperty('contact')
    expect(aboutSource).not.toMatch(/[\w.+-]+@[\w-]+\.\w+/)
  })

  it('ha un’immagine entro i limiti', () => {
    const problems = imageProblems(String(about.hero?.image ?? ''), PUBLIC)
    expectNoProblems('content/pages/about.yml', problems.map(problem => `hero.image: ${problem}`))
  })
})

describe('immagine predefinita per i social', () => {
  it('è entro i limiti', () => {
    expectNoProblems('app/utils/images.ts', imageProblems(DEFAULT_SOCIAL_IMAGE, PUBLIC))
  })
})

describe('content/news', () => {
  // Senza questo controllo, una cartella spostata farebbe passare il test senza controllare nulla.
  it('contiene almeno un Articolo', () => {
    expect(articles).not.toEqual([])
  })

  it('legge la Redazione da "Chi siamo"', () => {
    expect(references.bylines).not.toEqual([])
  })

  it.each(articles)('%s ha tutti i campi, con Sezione e Firma del giornale, e immagini entro i limiti', async (file) => {
    const { data, body } = readArticle(file)
    expectNoProblems(`content/news/${file}`,
      [...validateArticle(data, references), ...await validateBodyImages(body, PUBLIC)])
  })
})
