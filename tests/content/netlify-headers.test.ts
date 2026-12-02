import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const netlify = readFileSync(new URL('../../netlify.toml', import.meta.url), 'utf-8')

describe('netlify.toml', () => {
  // Netlify serve ogni file .xml come application/xml, e il feed ha un tipo suo.
  it('serve il feed come application/rss+xml', () => {
    const rule = netlify.match(/\[\[headers\]\]\s*for = "\/rss\.xml"\s*\[headers\.values\]\s*Content-Type = "(.+)"/)
    expect(rule?.[1]).toBe('application/rss+xml; charset=utf-8')
  })
})
