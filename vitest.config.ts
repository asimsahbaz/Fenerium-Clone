import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'
import { defineVitestProject } from '@nuxt/test-utils/config'

const root = fileURLToPath(new URL('./', import.meta.url))

/**
 * İki test projesi:
 *  - unit : saf TypeScript (utils, composable mantığı, Express API) — Node ortamı, hızlı
 *  - nuxt : Pinia store'ları ve Vue bileşenleri — @nuxt/test-utils "nuxt" ortamı (happy-dom, auto-import'lar çalışır)
 */
export default defineConfig({
  test: {
    projects: [
      {
        resolve: { alias: { '~': root, '@': root } },
        test: {
          name: 'unit',
          environment: 'node',
          include: ['tests/unit/**/*.test.ts', 'tests/api/**/*.test.ts'],
        },
      },
      await defineVitestProject({
        test: {
          name: 'nuxt',
          environment: 'nuxt',
          include: ['tests/nuxt/**/*.test.ts'],
          environmentOptions: {
            nuxt: { domEnvironment: 'happy-dom' },
          },
        },
      }),
    ],
  },
})
