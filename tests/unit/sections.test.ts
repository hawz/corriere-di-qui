import { describe, expect, it } from 'vitest'
import { sectionName, sectionsWithArticles, sectionTextClass } from '../../app/utils/sections'

const slugs = (articles: { sezione: string }[]) => sectionsWithArticles(articles).map(section => section.slug)

describe('sectionsWithArticles', () => {
  it('tiene solo le Sezioni con almeno un Articolo, nell’ordine dell’elenco', () => {
    expect(slugs([{ sezione: 'tech' }, { sezione: 'attualita' }, { sezione: 'tech' }])).toEqual(['attualita', 'tech'])
  })

  it('fa comparire una Sezione con il suo primo Articolo', () => {
    expect(slugs([{ sezione: 'opinioni' }])).toEqual(['opinioni'])
  })

  it('senza Articoli non propone Sezioni', () => {
    expect(slugs([])).toEqual([])
  })
})

describe('looking a Sezione up by slug', () => {
  it('gives its name and the class of its color', () => {
    expect([sectionName('tech'), sectionTextClass('tech')]).toEqual(['Tech', 'text-newsblue'])
  })

  it.each(['sconosciuta', undefined])('gives no name and grey for a slug that is not in the list (%j)', (slug) => {
    expect([sectionName(slug), sectionTextClass(slug)]).toEqual(['', 'text-muted'])
  })
})
