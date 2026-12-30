import { defineConfig } from 'vitest/config'
import { resolveSiteUrl } from './site.config.js'

export default defineConfig({
  // Same site-address constant that vite.config.ts injects into the app bundle.
  define: {
    __SITE_URL__: JSON.stringify(resolveSiteUrl(process.env)),
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
})
