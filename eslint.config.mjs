// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt({
  rules: {
    // Style only: without a formatter, the automatic fix leaves the templates badly indented.
    'vue/first-attribute-linebreak': 'off',
    'vue/html-self-closing': 'off',
  },
})
