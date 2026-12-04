import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { DEFAULT_SOCIAL_IMAGE } from '../../app/utils/images'
import { SECTIONS } from '../../app/utils/sections'
import { articleFiles, readArticle, readPageFile } from '../../scripts/content-files'
import { imageProblems, validateArticle, validateBodyImages, validateClassifieds, validateHoroscope } from './validators'

const PUBLIC = fileURLToPath(new URL('../../public', import.meta.url))

const { data: about, source: aboutSource } = readPageFile('about')
const newsroom: { name: string }[] = about.team?.items ?? []

const references = {
  publicDir: PUBLIC,
  sections: SECTIONS.map(section => section.slug),
  bylines: newsroom.map(member => member.name),
}

// The error message carries the file and one problem per line.
const expectNoProblems = (file: string, problems: string[]) =>
  expect(problems, `${file}\n  - ${problems.join('\n  - ')}`).toEqual([])

const articles = articleFiles()

describe('content/pages/about.yml', () => {
  // The domain of the newspaper has no DNS records, so no address on that domain receives mail.
  it('has no contact block and no email address', () => {
    expect(about).not.toHaveProperty('contact')
    expect(aboutSource).not.toMatch(/[\w.+-]+@[\w-]+\.\w+/)
  })

  it('has an image within the limits', () => {
    const problems = imageProblems(String(about.hero?.image ?? ''), PUBLIC)
    expectNoProblems('content/pages/about.yml', problems.map(problem => `hero.image: ${problem}`))
  })
})

describe('content/pages/oroscopo.yml', () => {
  it('has twelve signs and predictions within the limits', () => {
    expectNoProblems('content/pages/oroscopo.yml', validateHoroscope(readPageFile('oroscopo').data))
  })
})

describe('content/pages/inserzioni.yml', () => {
  it('has at least ten classifieds within the limits', () => {
    expectNoProblems('content/pages/inserzioni.yml', validateClassifieds(readPageFile('inserzioni').data, PUBLIC))
  })
})

describe('default social image', () => {
  it('is within the limits', () => {
    expectNoProblems('app/utils/images.ts', imageProblems(DEFAULT_SOCIAL_IMAGE, PUBLIC))
  })
})

describe('content/news', () => {
  // Without this check, a moved folder would make the test pass without checking anything.
  it('has at least one article', () => {
    expect(articles).not.toEqual([])
  })

  it('reads the newsroom from "Chi siamo"', () => {
    expect(references.bylines).not.toEqual([])
  })

  it.each(articles)('%s has every field, with a section and a byline of the newspaper, and images within the limits', async (file) => {
    const { data, body } = readArticle(file)
    expectNoProblems(`content/news/${file}`,
      [...validateArticle(data, references), ...await validateBodyImages(body, PUBLIC)])
  })
})
