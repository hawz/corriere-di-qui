import { describe, expect, it } from 'vitest'
import { articlePath, articleStem, sortNewestFirst } from '../../app/utils/articles'

describe('the address of an Articolo', () => {
  it('is its stem from the site root', () => {
    expect(articlePath('news/un-titolo')).toBe('/news/un-titolo')
  })

  it('gives back the stem the page looks up, from the last part of the address', () => {
    expect(articleStem('un-titolo')).toBe('news/un-titolo')
  })
})

describe('sortNewestFirst', () => {
  const stems = (articles: { stem: string }[]) => articles.map(article => article.stem)

  it('puts the newest first, and on the same day sorts by stem', () => {
    const sorted = sortNewestFirst([
      { stem: 'news/b', date: '2026-03-20' },
      { stem: 'news/vecchio', date: '2026-01-01' },
      { stem: 'news/a', date: '2026-03-20' },
      { stem: 'news/nuovo', date: '2026-04-02' },
    ])
    expect(stems(sorted)).toEqual(['news/nuovo', 'news/a', 'news/b', 'news/vecchio'])
  })

  it('leaves the list it receives as it was', () => {
    const articles = [{ stem: 'news/vecchio', date: '2026-01-01' }, { stem: 'news/nuovo', date: '2026-04-02' }]
    sortNewestFirst(articles)
    expect(stems(articles)).toEqual(['news/vecchio', 'news/nuovo'])
  })
})
