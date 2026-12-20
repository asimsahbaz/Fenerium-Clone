// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt(
  {
    ignores: ['.output/**', '.nuxt/**', 'coverage/**', 'server-api/data/**', 'public/**', 'docs/**'],
  },
  {
    rules: {
      // Ödev kuralı: açık `any` kullanımı yasaktır.
      '@typescript-eslint/no-explicit-any': 'error',
      'no-console': ['warn', { allow: ['warn', 'error', 'info'] }],
      'vue/multi-word-component-names': 'off',
      'vue/no-v-html': 'off',
    },
  },
)
