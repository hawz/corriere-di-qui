import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const read = (file: string) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf-8')

describe('Node version', () => {
  // CI reads .nvmrc; on Netlify the NODE_VERSION of netlify.toml takes precedence.
  it('is the same in .nvmrc and in netlify.toml', () => {
    expect(read('netlify.toml').match(/^\s*NODE_VERSION = "(.+)"$/m)?.[1]).toBe(read('.nvmrc').trim())
  })
})
