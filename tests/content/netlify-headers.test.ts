import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const netlify = readFileSync(new URL('../../netlify.toml', import.meta.url), 'utf-8')

describe('netlify.toml', () => {
  // Netlify serves every .xml file as application/xml, and the feed has a type of its own.
  it('serves the feed as application/rss+xml', () => {
    const rule = netlify.match(/\[\[headers\]\]\s*for = "\/rss\.xml"\s*\[headers\.values\]\s*Content-Type = "(.+)"/)
    expect(rule?.[1]).toBe('application/rss+xml; charset=utf-8')
  })
})
