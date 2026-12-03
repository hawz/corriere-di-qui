import { describe, expect, it } from 'vitest'
import { sectionName, sectionsWithArticles, sectionTextClass } from '../../app/utils/sections'

const slugs = (articles: { sezione: string }[]) => sectionsWithArticles(articles).map(section => section.slug)

describe('sectionsWithArticles', () => {
  it('keeps only the sections with at least one article, in the order of the list', () => {
    expect(slugs([{ sezione: 'tech' }, { sezione: 'attualita' }, { sezione: 'tech' }])).toEqual(['attualita', 'tech'])
  })

  it('makes a section appear with its first article', () => {
    expect(slugs([{ sezione: 'opinioni' }])).toEqual(['opinioni'])
  })

  it('offers no section without articles', () => {
    expect(slugs([])).toEqual([])
  })
})

describe('looking a section up by slug', () => {
  it('gives its name and the class of its color', () => {
    expect([sectionName('tech'), sectionTextClass('tech')]).toEqual(['Tech', 'text-newsblue'])
  })

  it.each(['sconosciuta', undefined])('gives no name and grey for a slug that is not in the list (%j)', (slug) => {
    expect([sectionName(slug), sectionTextClass(slug)]).toEqual(['', 'text-muted'])
  })
})
