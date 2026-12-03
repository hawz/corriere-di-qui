import { describe, expect, it } from 'vitest'
import { menuEntries, sectionPath } from '../../app/utils/navigation'

describe('sectionPath', () => {
  it('is /news filtered by the section', () => {
    expect(sectionPath('tech')).toBe('/news?sezione=tech')
  })
})

describe('menuEntries', () => {
  it('lists the front page, the sections in the order received, and "Chi siamo"', () => {
    expect(menuEntries([{ slug: 'attualita', label: 'Attualità' }, { slug: 'tech', label: 'Tech' }])).toEqual([
      { label: 'Prima Pagina', path: '/' },
      { label: 'Attualità', path: '/news?sezione=attualita', section: 'attualita' },
      { label: 'Tech', path: '/news?sezione=tech', section: 'tech' },
      { label: 'Chi siamo', path: '/about' },
    ])
  })

  it('keeps the two fixed pages without sections', () => {
    expect(menuEntries([]).map(entry => entry.path)).toEqual(['/', '/about'])
  })
})
