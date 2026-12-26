import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { TEMPLES } from './src/data/temples'
import { feedIcs } from './src/lib/feed'
import { FEED_PATHS } from './src/lib/site'

/**
 * The subscribe-once calendar feeds, written as plain files after the build (no server).
 * Temple pages and the sitemap come from scripts/prerender.mjs.
 */
function calendarFeeds(): Plugin {
  let outDir = 'dist'
  return {
    name: 'darshanslot-calendar-feeds',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir
    },
    closeBundle() {
      const built = new Date()
      mkdirSync(join(outDir, 'calendar'), { recursive: true })
      const tirumala = TEMPLES.filter((temple) => temple.id === 'tirumala')
      writeFileSync(join(outDir, FEED_PATHS.tirumala.slice(1)), feedIcs(tirumala, 'Tirumala TTD quota openings (Darshan Slot)', built))
      writeFileSync(join(outDir, FEED_PATHS.all.slice(1)), feedIcs(TEMPLES, 'Temple quota openings (Darshan Slot)', built))
    },
  }
}

export default defineConfig({
  plugins: [react(), calendarFeeds()],
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
})
