import withNuxt from './.nuxt/eslint.config.mjs'

const MAX_COMPONENT_LINES = 150

export default withNuxt(
  {
    files: ['app/**/*.vue'],
    rules: {
      'max-lines': ['error', { max: MAX_COMPONENT_LINES, skipBlankLines: true, skipComments: true }],
    },
  },
  {
    files: ['**/*.{ts,vue}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },
)
