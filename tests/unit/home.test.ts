import { describe, expect, it } from 'vitest'
import { arrangeHome } from '../../app/utils/home'

// The articles arrive newest first: their initials are enough here.
describe('arrangeHome', () => {
  it('repeats no article when there are enough of them', () => {
    expect(arrangeHome(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']))
      .toEqual({ lead: 'a', sidebar: ['b', 'c', 'd'], grid: ['e', 'f', 'g'] })
  })

  it('keeps the grid full, first with the articles not shown yet', () => {
    expect(arrangeHome(['a', 'b', 'c', 'd', 'e', 'f']))
      .toEqual({ lead: 'a', sidebar: ['b', 'c', 'd'], grid: ['e', 'f', 'b'] })
  })

  it('works without articles too', () => {
    expect(arrangeHome([])).toEqual({ lead: null, sidebar: [], grid: [] })
  })
})
