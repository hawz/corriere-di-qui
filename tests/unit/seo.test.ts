import { describe, expect, it } from 'vitest'
import { canonicalUrl, pageTitle } from '../../app/utils/seo'

describe('pageTitle', () => {
  it('adds the name of the site to the title of the page', () => {
    expect(pageTitle('News', 'Il Corriere di Qui')).toBe('News — Il Corriere di Qui')
  })

  it.each([undefined, ''])('is the name of the site for a page without a title (%j)', (missing) => {
    expect(pageTitle(missing, 'Il Corriere di Qui')).toBe('Il Corriere di Qui')
  })
})

describe('canonicalUrl', () => {
  it('is the site address followed by the path of the page', () => {
    expect(canonicalUrl('https://example.test', '/news/un-titolo')).toBe('https://example.test/news/un-titolo')
  })

  it('is the site address without a trailing slash for the home', () => {
    expect(canonicalUrl('https://example.test', '/')).toBe('https://example.test')
  })
})
