import { describe, expect, it } from 'vitest'
import { withoutTrailingSlash } from '../../app/utils/path'

describe('withoutTrailingSlash', () => {
  it.each([
    ['/about/', '/about'],
    ['/about', '/about'],
    ['/news/buche-patrimonio-cittadino/', '/news/buche-patrimonio-cittadino'],
    ['/about//', '/about'],
  ])('%s becomes %s', (path, expected) => {
    expect(withoutTrailingSlash(path)).toBe(expected)
  })

  it('keeps the home as `/`', () => {
    expect(withoutTrailingSlash('/')).toBe('/')
  })
})
