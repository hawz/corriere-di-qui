import { defineConfig } from 'vitest/config'

// Three test groups, in Node and without the Nuxt runtime:
// `content` reads the files of the repo; `unit` tests the functions of app/utils/ and scripts/;
// `site` reads the generated site, so it needs `npm run generate`.
export default defineConfig({
  test: {
    projects: [
      { test: { name: 'content', include: ['tests/content/**/*.test.ts'], environment: 'node' } },
      { test: { name: 'unit', include: ['tests/unit/**/*.test.ts'], environment: 'node' } },
      { test: { name: 'site', include: ['tests/site/**/*.test.ts'], environment: 'node' } },
    ],
  },
})
