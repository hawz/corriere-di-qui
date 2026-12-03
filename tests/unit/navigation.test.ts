import { describe, expect, it } from 'vitest'
import { menuEntries, SECTION_PARAM, sectionPath } from '../../app/utils/navigation'

describe('sectionPath', () => {
  it('is /news filtered by the Sezione', () => {
    expect(sectionPath('tech')).toBe('/news?sezione=tech')
  })

  it('uses the parameter that /news reads', () => {
    expect(SECTION_PARAM).toBe('sezione')
  })
})

describe('menuEntries', () => {
  it('lists the front page, the Sezioni in the order received, and "Chi siamo"', () => {
    expect(menuEntries([{ slug: 'attualita', label: 'Attualità' }, { slug: 'tech', label: 'Tech' }])).toEqual([
      { label: 'Prima Pagina', path: '/' },
      { label: 'Attualità', path: '/news?sezione=attualita', section: 'attualita' },
      { label: 'Tech', path: '/news?sezione=tech', section: 'tech' },
      { label: 'Chi siamo', path: '/about' },
    ])
  })

  it('keeps the two fixed pages without Sezioni', () => {
    expect(menuEntries([]).map(entry => entry.path)).toEqual(['/', '/about'])
  })
})
