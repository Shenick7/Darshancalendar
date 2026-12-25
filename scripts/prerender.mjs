// Runs after `vite build` and the SSR build of src/prerender/entry.tsx.
// Writes crawlable HTML: a content snapshot inside #root, static temple guides, and the sitemap.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const ssr = join(root, '.prerender', 'entry.js')
const mod = await import(pathToFileURL(ssr).href)

const buildTime = new Date()
const indexPath = join(dist, 'index.html')
let html = readFileSync(indexPath, 'utf8')
if (!html.includes('<div id="root"></div>')) throw new Error('prerender: #root placeholder not found in dist/index.html')
html = html.replace('<div id="root"></div>', `<div id="root">${mod.renderHomeSnapshot(buildTime)}</div>`)
if (!html.includes('<!-- prerender:jsonld -->')) throw new Error('prerender: JSON-LD marker not found in dist/index.html')
html = html.replace('<!-- prerender:jsonld -->', `<script type="application/ld+json">${mod.homeJsonLd()}</script>`)
writeFileSync(indexPath, html)

const templesDir = join(dist, 'temples')
mkdirSync(templesDir, { recursive: true })
writeFileSync(join(templesDir, 'index.html'), mod.renderTemplesIndex())
for (const temple of mod.TEMPLES) {
  const dir = join(dist, mod.templePath(temple.id))
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'index.html'), mod.renderTemplePage(temple))
}
writeFileSync(join(dist, 'sitemap.xml'), mod.renderSitemap())
rmSync(join(root, '.prerender'), { recursive: true, force: true })
console.log(`prerender: home snapshot + ${mod.TEMPLES.length} temple guides + sitemap written`)
