import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { TEMPLES } from './src/data/temples'
import { feedIcs } from './src/lib/feed'
import { FEED_PATHS, feedPath } from './src/lib/site'
import { resolveSiteUrl } from './site.config.js'
import { registerNames, registerProse, type Locale } from './src/i18n'
import { proseTa } from './src/i18n/prose-ta'
import { namesTa } from './src/i18n/names-ta'
import { proseTe } from './src/i18n/prose-te'
import { namesTe } from './src/i18n/names-te'
import { proseHi } from './src/i18n/prose-hi'
import { namesHi } from './src/i18n/names-hi'
import { proseKn } from './src/i18n/prose-kn'
import { namesKn } from './src/i18n/names-kn'
import { proseMr } from './src/i18n/prose-mr'
import { namesMr } from './src/i18n/names-mr'
import { proseBn } from './src/i18n/prose-bn'
import { namesBn } from './src/i18n/names-bn'


/**
 * Writes the site address from site.config.js (or the VITE_SITE_URL build variable)
 * into index.html, where __SITE_URL__ marks canonical, og:url, og:image,
 * twitter:image and JSON-LD. scripts/prerender.mjs does the same for the
 * generated pages, robots.txt and sw.js.
 */
function siteUrlHtml(): Plugin {
  let siteUrl = ''
  return {
    name: 'darshanslot-site-url',
    config(_config, { mode }) {
      // Real environment variables win over .env files, as in scripts/prerender.mjs.
      siteUrl = resolveSiteUrl({ ...loadEnv(mode, '.', ''), ...process.env } as Record<string, string | undefined>)
      return { define: { __SITE_URL__: JSON.stringify(siteUrl) } }
    },
    transformIndexHtml(html) {
      return html.replaceAll('__SITE_URL__', siteUrl)
    },
  }
}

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
      // Localized feeds: /calendar/<lang>/tirumala.ics + all.ics
      const overlays: Array<[Locale, typeof proseTa, typeof namesTa]> = [
        ['ta', proseTa, namesTa], ['te', proseTe, namesTe], ['hi', proseHi, namesHi],
        ['kn', proseKn, namesKn], ['mr', proseMr, namesMr], ['bn', proseBn, namesBn],
      ]
      for (const [locale, prose, names] of overlays) {
        registerProse(locale, prose)
        registerNames(locale, names)
        mkdirSync(join(outDir, 'calendar', locale), { recursive: true })
        writeFileSync(join(outDir, feedPath('tirumala', locale).slice(1)), feedIcs(tirumala, 'Tirumala TTD quota openings (Darshan Slot)', built, locale))
        writeFileSync(join(outDir, feedPath('all', locale).slice(1)), feedIcs(TEMPLES, 'Temple quota openings (Darshan Slot)', built, locale))
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), siteUrlHtml(), calendarFeeds()],
  // scripts/prerender.mjs reads this to list the files behind "Save for offline", then deletes it.
  build: { manifest: true },
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
})
