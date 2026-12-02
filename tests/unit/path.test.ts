import { describe, expect, it } from 'vitest'
import { generatedPageFile, withoutTrailingSlash } from '../../app/utils/path'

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

describe('generatedPageFile', () => {
  it.each([
    ['/', 'index.html'],
    ['/about', 'about.html'],
    ['/news', 'news.html'],
    ['/news/buche-patrimonio-cittadino', 'news/buche-patrimonio-cittadino.html'],
    ['/news/buche-patrimonio-cittadino/', 'news/buche-patrimonio-cittadino.html'],
  ])('%s is written to %s', (path, expected) => {
    expect(generatedPageFile(path)).toBe(expected)
  })
})
