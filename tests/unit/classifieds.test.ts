import { describe, expect, it } from 'vitest'
import { drawClassifieds, splitAfterParagraph } from '../../app/utils/classifieds'

const POSITIONS = ['ear-left', 'ear-right', 'footer'] as const

// A random source that always gives the same value, as Math.random would: from 0 up to, not including, 1.
const always = (value: number) => () => value

describe('drawClassifieds', () => {
  const classifieds = ['Forno', 'Barbiere', 'Ferramenta', 'Pizzeria']

  it.each([0, 0.5, 0.999])('gives every position a classified of its own, when random gives %s', (value) => {
    const drawn = drawClassifieds(classifieds, POSITIONS, always(value))
    expect(Object.keys(drawn)).toEqual([...POSITIONS])
    expect(new Set(Object.values(drawn)).size).toBe(3)
    for (const classified of Object.values(drawn)) expect(classifieds).toContain(classified)
  })

  it('draws differently with a different random source', () => {
    expect(drawClassifieds(classifieds, POSITIONS, always(0)))
      .not.toEqual(drawClassifieds(classifieds, POSITIONS, always(0.999)))
  })

  it('can draw any of the classifieds', () => {
    const drawn = new Set<string>()
    for (let draw = 0; draw < 200; draw++) drawn.add(drawClassifieds(classifieds, ['footer']).footer!)
    expect(drawn).toEqual(new Set(classifieds))
  })

  it('leaves the last positions empty rather than repeat a classified', () => {
    expect(drawClassifieds(['Forno'], POSITIONS, always(0))).toEqual({ 'ear-left': 'Forno' })
  })

  it('does not change the list it receives', () => {
    const list = [...classifieds]
    drawClassifieds(list, POSITIONS, always(0))
    expect(list).toEqual(classifieds)
  })
})

// The nodes of the body of an article, as @nuxt/content gives them: `[tag, props, ...children]`.
const paragraph = (text: string) => ['p', {}, text]
const heading = (text: string) => ['h2', {}, text]

describe('splitAfterParagraph', () => {
  it('cuts right after the paragraph asked for, counting only paragraphs', () => {
    const nodes = [heading('Titolo'), paragraph('Uno.'), heading('Altro'), paragraph('Due.'), heading('Ancora'), paragraph('Tre.')]
    expect(splitAfterParagraph(nodes, 2)).toEqual([nodes.slice(0, 4), nodes.slice(4)])
  })

  it('does not count a paragraph made only of images', () => {
    const image = ['p', {}, ['img', { src: '/images/foto.webp' }]]
    const nodes = [paragraph('Uno.'), image, paragraph('Due.'), paragraph('Tre.')]
    expect(splitAfterParagraph(nodes, 2)).toEqual([nodes.slice(0, 3), nodes.slice(3)])
  })

  it.each([
    { when: 'the paragraph is the last node', nodes: [paragraph('Uno.'), paragraph('Due.')] },
    { when: 'there are fewer paragraphs', nodes: [paragraph('Uno.'), heading('Titolo')] },
    // @nuxt/content ends with a <style> the body that has highlighted code.
    { when: 'only styles follow', nodes: [paragraph('Uno.'), paragraph('Due.'), ['style', {}, 'html .shiki {}']] },
  ])('leaves nothing after the cut when $when', ({ nodes }) => {
    expect(splitAfterParagraph(nodes, 2)).toEqual([nodes, []])
  })
})
