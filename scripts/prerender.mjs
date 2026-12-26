/**
 * Build-time prerendering for DarshanSlot (zero dependencies, ₹0 static).
 *
 * Runs after `vite build` (see package.json "build"). Generates:
 *  - dist/temple/<id>/index.html  SPA shell with unique SEO tags + no-JS fallback
 *  - dist/temples/index.html      index of all temple guide pages
 *  - dist/temple.css              shared stylesheet for the static pages
 *  - dist/sitemap.xml             real crawlable URLs (no query duplicates)
 *  - a static fallback inside dist/index.html #root (React replaces it)
 *  - the temple-page precache list inside dist/sw.js
 *
 * Static pages describe quota patterns and honest status labels only.
 * They never print a computed "next opening" date, which would go stale
 * in cached HTML and could be mistaken for an official announcement.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

export const SITE_URL = 'https://darshanslot.vercel.app'
export const DISCLAIMER =
  'DarshanSlot is an independent, free planning aid. It is not a government or temple-trust platform, ' +
  'it does not sell tickets, and it is not authorised by any temple authority. Booking happens only on ' +
  'the official portal linked on each page. Always confirm the final notice there before you travel.'

export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

function timeLabel(hour, minute) {
  const suffix = hour >= 12 ? 'PM' : 'AM'
  const h12 = hour % 12 === 0 ? 12 : hour % 12
  return `${h12}:${String(minute).padStart(2, '0')} ${suffix} IST`
}

/** Honest status vocabulary: confirmed is never claimed from pattern/report data. */
export function statusLabel(rule, now = new Date()) {
  if (rule.status === 'check') {
    return 'Awaiting official announcement — no dated release we can confirm. Check the official portal.'
  }
  if (rule.cadence.kind === 'fixed') {
    const opensUtc = Date.UTC(rule.cadence.year, rule.cadence.month - 1, rule.cadence.day, rule.cadence.hour, rule.cadence.minute) - 330 * 60 * 1000
    if (opensUtc <= now.getTime()) {
      return 'This reported window has passed. Awaiting official announcement for the next window — confirm on the official portal.'
    }
    return 'Expected — reported/pattern date, not yet an official announcement. Confirm on the official portal.'
  }
  return 'Expected — based on recent official notices; the next release is awaiting official announcement. Confirm on the official portal.'
}

/** "official portal", unless we could not confirm the listed site belongs to the trust. */
export function portalLabel(temple) {
  return temple.domainUnconfirmed ? 'listed site (not confirmed as official)' : 'official portal'
}

export function cadenceLabel(rule) {
  const c = rule.cadence
  if (rule.status === 'check') {
    return 'No confirmed release day or time is published here, on purpose: guessing one could send you to the portal on the wrong day.'
  }
  switch (c.kind) {
    case 'monthly':
      return `Pattern from recent notices: usually opens on day ${c.day} of the month at ${timeLabel(c.hour, c.minute)}, for darshan about ${c.monthsAhead} month${c.monthsAhead === 1 ? '' : 's'} ahead. The trust confirms each month's exact dates about a week ahead.`
    case 'monthStart':
      return `Pattern from recent notices: usually opens on day 1 of the month at ${timeLabel(c.hour, c.minute)}, for darshan about ${c.monthsAhead} month${c.monthsAhead === 1 ? '' : 's'} ahead.`
    case 'daily':
      return `Daily pattern: check around ${timeLabel(c.hour, c.minute)} for ${c.forLabel}.`
    case 'daysAhead':
      return `Booking window about ${c.days} days ahead of the visit date.`
    case 'fixed':
      return `Reported opening: ${c.day} ${MONTHS[c.month - 1]} ${c.year} at ${timeLabel(c.hour, c.minute)}, for ${c.forLabel}.`
    default:
      return ''
  }
}

function templeNav(temples, currentId) {
  const items = temples
    .map((t) =>
      t.id === currentId
        ? `<li><strong aria-current="page">${escapeHtml(t.shortName)}</strong></li>`
        : `<li><a href="/temple/${t.id}">${escapeHtml(t.shortName)}</a></li>`,
    )
    .join('\n')
  return `<nav aria-label="All temple guides"><h2>All 20 temple guides</h2><ul class="temple-nav">${items}</ul></nav>`
}

function head({ title, description, canonical }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<link rel="canonical" href="${canonical}">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${canonical}">
<meta property="og:site_name" content="Darshan Slot">
<meta property="og:locale" content="en_IN">
<meta property="og:image" content="${SITE_URL}/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeHtml(title)}">
<meta name="twitter:description" content="${escapeHtml(description)}">
<meta name="twitter:image" content="${SITE_URL}/og.jpg">
<meta name="theme-color" content="#7a1f2b">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="stylesheet" href="/temple.css">
</head>`
}

export function renderTemplePage(temple, temples, { lastReviewedLabel, now = new Date() } = {}) {
  const canonical = `${SITE_URL}/temple/${temple.id}`
  const title = `${temple.name} — Darshan Quota, Dress Code & Official Booking | Darshan Slot`
  const description = `${temple.shortName}, ${temple.city}: darshan quota status, dress code, ID rules and the ${portalLabel(temple)} (${temple.officialDomain}). Independent guide; book only on the official site.`
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        name: title,
        url: canonical,
        description,
        inLanguage: 'en-IN',
        isPartOf: { '@type': 'WebSite', name: 'Darshan Slot', url: `${SITE_URL}/` },
        about: {
          '@type': 'PlaceOfWorship',
          name: temple.name,
          address: { '@type': 'PostalAddress', addressLocality: temple.city, addressRegion: temple.state, addressCountry: 'IN' },
          url: temple.officialUrl,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Darshan Slot', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Temple guides', item: `${SITE_URL}/temples/` },
          { '@type': 'ListItem', position: 3, name: temple.shortName, item: canonical },
        ],
      },
    ],
  }
  const quotas = temple.quotas
    .map(
      (rule) => `<article class="quota">
<h3>${escapeHtml(rule.title)}</h3>
<p class="status"><strong>Status:</strong> ${escapeHtml(statusLabel(rule, now))}</p>
<p>${escapeHtml(rule.detail)}</p>
<p>${escapeHtml(cadenceLabel(rule))}</p>
${rule.source ? `<p class="source"><strong>Source:</strong> ${escapeHtml(rule.source)}</p>` : ''}
</article>`,
    )
    .join('\n')
  const festivals = temple.peakFestivals
    .map((f) => `<li><strong>${escapeHtml(f.name)}</strong> (${escapeHtml(f.start)} to ${escapeHtml(f.end)}) — expected crowd level: ${escapeHtml(f.level)}. Planning guidance only, not live crowd data.</li>`)
    .join('\n')
  const checklist = temple.checklist.map((item) => `<li>${escapeHtml(item)}</li>`).join('\n')

  return `${head({ title, description, canonical })}
<body>
<a class="skip" href="#main">Skip to content</a>
<header><p class="kicker">Darshan Slot · independent temple quota guide</p>
<p><a href="/">Home</a> · <a href="/temples/">All temple guides</a> · <a href="/temple/${temple.id}">Open interactive planner</a></p></header>
<main id="main">
<h1>${escapeHtml(temple.name)}</h1>
<p class="meta">${escapeHtml(temple.city)}, ${escapeHtml(temple.state)} · ${escapeHtml(temple.deity)}</p>
<p>${escapeHtml(temple.summary)}</p>
<p class="official"><a class="btn" href="${escapeHtml(temple.officialUrl)}" target="_blank" rel="noopener noreferrer">${temple.domainUnconfirmed ? 'Listed site, not confirmed as official' : 'Book only on the official portal'}: ${escapeHtml(temple.officialDomain)} ↗</a></p>
<p>${escapeHtml(temple.officialNote)}</p>
<p class="reviewed">Rules last reviewed ${escapeHtml(lastReviewedLabel)}. Source for booking rules: the official portal above.</p>

<h2>Darshan quota status</h2>
${quotas}

<h2>Before you go</h2>
<dl>
<dt>Dress code</dt><dd>${escapeHtml(temple.dressCode)}</dd>
<dt>ID proof</dt><dd>${escapeHtml(temple.idProof)}</dd>
<dt>Mobile / camera / locker</dt><dd>${escapeHtml(temple.lockerRules)}</dd>
<dt>Darshan timings</dt><dd>${escapeHtml(temple.darshanTimings)}</dd>
<dt>Free darshan</dt><dd>${escapeHtml(temple.freeDarshan)}</dd>
<dt>Booking notes</dt><dd>${escapeHtml(temple.bookingNotes)}</dd>
<dt>Nearest railway station</dt><dd>${escapeHtml(temple.nearestRail)}</dd>
<dt>Nearest airport</dt><dd>${escapeHtml(temple.nearestAirport)}</dd>
<dt>Crowd notes</dt><dd>${escapeHtml(temple.crowdNotes)}</dd>
</dl>

<h2>Peak festival windows</h2>
<ul>${festivals}</ul>
<p>Festival windows are planning guidance from past patterns, not official announcements or live crowd levels. Confirm dates and restrictions on the official portal.</p>

<h2>Devotee checklist</h2>
<ul>${checklist}</ul>

${templeNav(temples, temple.id)}
</main>
<footer>
<p>${escapeHtml(DISCLAIMER)}</p>
<p>Darshan Slot — A Shenick Jain Product · <a href="/">darshanslot.vercel.app</a></p>
</footer>
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</body>
</html>
`
}

function templeSeo(temple) {
  const canonical = `${SITE_URL}/temple/${temple.id}`
  const title = `${temple.name} — Darshan Quota, Dress Code & Official Booking | Darshan Slot`
  const description = `${temple.shortName}, ${temple.city}: darshan quota status, dress code, ID rules and the ${portalLabel(temple)} (${temple.officialDomain}). Independent guide; book only on the listed site.`
  return { canonical, title, description }
}

/** Readable temple facts for crawlers and no-JS visitors. React replaces #root on load. */
export function renderTempleFallback(temple, { lastReviewedLabel } = {}) {
  const quotas = temple.quotas
    .map(
      (rule) =>
        `<li><strong>${escapeHtml(rule.title)}.</strong> ${escapeHtml(rule.detail)}${rule.source ? ` Source: ${escapeHtml(rule.source)}.` : ''}</li>`,
    )
    .join('\n')
  return `<article class="static-fallback">
<h2>${escapeHtml(temple.name)}</h2>
<p>${escapeHtml(temple.city)}, ${escapeHtml(temple.state)} · ${escapeHtml(temple.deity)}</p>
<p>${escapeHtml(temple.summary)}</p>
<p>${temple.domainUnconfirmed ? 'Listed site, not confirmed as official' : 'Official booking portal'}: <a href="${escapeHtml(temple.officialUrl)}" rel="noopener noreferrer">${escapeHtml(temple.officialDomain)}</a></p>
<p>${escapeHtml(temple.officialNote)}</p>
<p><strong>Dress code:</strong> ${escapeHtml(temple.dressCode)}</p>
<p><strong>ID proof:</strong> ${escapeHtml(temple.idProof)}</p>
<p><strong>Darshan timings:</strong> ${escapeHtml(temple.darshanTimings)}</p>
<h3>Quota notes</h3>
<ul>${quotas}</ul>
<p>Rules last reviewed ${escapeHtml(lastReviewedLabel ?? '')}. ${escapeHtml(DISCLAIMER)}</p>
<p><a href="/">Back to Darshan Slot</a></p>
</article>`
}

function replaceTag(html, pattern, replacement) {
  if (!pattern.test(html)) throw new Error(`SPA template missing ${pattern}`)
  return html.replace(pattern, replacement)
}

function replaceMeta(html, attr, key, content) {
  const pattern = new RegExp(`<meta\\b[^>]*\\b${attr}=["']${key}["'][^>]*>`, 'i')
  return replaceTag(html, pattern, `<meta ${attr}="${key}" content="${escapeHtml(content)}" />`)
}

/** Stamp unique SEO tags onto the built SPA shell and put temple facts in #root. */
export function renderTempleSpaPage(spaHtml, temple, { lastReviewedLabel } = {}) {
  const { canonical, title, description } = templeSeo(temple)
  let html = spaHtml
  html = replaceTag(html, /<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`)
  html = replaceMeta(html, 'name', 'description', description)
  html = replaceTag(html, /<link\b[^>]*\brel=["']canonical["'][^>]*>/i, `<link rel="canonical" href="${canonical}" />`)
  html = replaceMeta(html, 'property', 'og:title', title)
  html = replaceMeta(html, 'property', 'og:description', description)
  html = replaceMeta(html, 'property', 'og:url', canonical)
  html = replaceMeta(html, 'name', 'twitter:title', title)
  html = replaceMeta(html, 'name', 'twitter:description', description)
  const fallback = renderTempleFallback(temple, { lastReviewedLabel })
  const root = `<div id="root"><noscript>${fallback}</noscript>${fallback}</div>`
  if (!html.includes('<div id="root"></div>')) throw new Error('SPA template #root placeholder not found')
  return html.replace('<div id="root"></div>', root)
}

export function renderTemplesIndex(temples, { lastReviewedLabel } = {}) {
  const canonical = `${SITE_URL}/temples/`
  const title = '20 Temple Darshan Guides — Quota Status & Official Portals | Darshan Slot'
  const description = 'Readable guides for 20 major Indian shrines: darshan quota status, dress code, ID rules and verified official booking portals. Independent; no agents, no ticket sales.'
  const items = temples
    .map(
      (t) => `<li><a href="/temple/${t.id}"><strong>${escapeHtml(t.shortName)}</strong></a> — ${escapeHtml(t.city)}, ${escapeHtml(t.state)} · ${portalLabel(t)}: ${escapeHtml(t.officialDomain)}</li>`,
    )
    .join('\n')
  return `${head({ title, description, canonical })}
<body>
<a class="skip" href="#main">Skip to content</a>
<header><p class="kicker">Darshan Slot · independent temple quota guide</p>
<p><a href="/">Home</a></p></header>
<main id="main">
<h1>Temple darshan guides</h1>
<p>Quota status, dress code, ID rules and the verified official booking portal for 20 major Indian shrines. Rules last reviewed ${escapeHtml(lastReviewedLabel)}.</p>
<ul class="index-list">${items}</ul>
</main>
<footer><p>${escapeHtml(DISCLAIMER)}</p></footer>
</body>
</html>
`
}

export function renderSitemap(temples, lastmod) {
  const urls = [
    { loc: `${SITE_URL}/`, priority: '1.0' },
    { loc: `${SITE_URL}/temples/`, priority: '0.9' },
    ...temples.map((t) => ({ loc: `${SITE_URL}/temple/${t.id}`, priority: t.flagship ? '0.9' : '0.8' })),
  ]
  const body = urls
    .map((u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <priority>${u.priority}</priority>\n  </url>`)
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`
}

/** Static content for the home #root; React replaces it when the app loads. */
export function renderHomeFallback(temples, { lastReviewedLabel } = {}) {
  const items = temples
    .map(
      (t) => `<li><a href="/temple/${t.id}">${escapeHtml(t.shortName)}</a> — ${escapeHtml(t.city)}, ${escapeHtml(t.state)} · ${portalLabel(t)}: ${escapeHtml(t.officialDomain)}</li>`,
    )
    .join('\n')
  // index.html already holds the header, h1, hero and <main>; this only fills #root inside main.
  return `<div class="static-fallback">
<h2>Darshan Slot — temple darshan quota calendar</h2>
<p>Expected quota patterns, crowd planner, dress code, ID rules, fake-site checker and calendar reminders for 20 major Indian shrines. Zero brokers, zero login, free.</p>
<p>${escapeHtml(DISCLAIMER)}</p>
<p>Rules last reviewed ${escapeHtml(lastReviewedLabel)}. The interactive planner needs JavaScript; every temple guide below works without it.</p>
<h2>Temple guides</h2>
<ul>${items}</ul>
</div>`
}

export const TEMPLE_CSS = `:root{--ivory:#faf7f2;--paper:#fff;--ink:#2a211c;--muted:#6b5d52;--maroon:#7a1f2b;--line:#e5d9c8}
@media (prefers-color-scheme:dark){:root{--ivory:#1a1410;--paper:#261d18;--ink:#f5ede4;--muted:#cbb9a8;--maroon:#f0b4bc;--line:#4b3b31}}
*{box-sizing:border-box}body{margin:0;background:var(--ivory);color:var(--ink);font-family:system-ui,-apple-system,"Segoe UI",sans-serif;line-height:1.6}
header,main,footer{max-width:760px;margin:0 auto;padding:16px}
h1{font-family:Georgia,serif;line-height:1.2;color:var(--maroon)}h2{margin-top:32px}h3{margin-bottom:4px}
a{color:var(--maroon);font-weight:600}a:focus-visible{outline:3px solid #d97706;outline-offset:2px}
.kicker{text-transform:uppercase;letter-spacing:.08em;font-size:13px;color:var(--muted);font-weight:700}
.meta,.reviewed,.source{color:var(--muted)}
.btn{display:inline-flex;align-items:center;min-height:44px;padding:10px 18px;background:#7a1f2b;color:#fff;border-radius:999px;text-decoration:none}
@media (prefers-color-scheme:dark){.btn{background:#9f2938}}
.quota{background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:14px 16px;margin:12px 0}
.status{margin:4px 0}
dt{font-weight:700;margin-top:14px}dd{margin:2px 0 0}
.temple-nav,.index-list{line-height:2}
.temple-nav a,.index-list a{display:inline-flex;align-items:center;min-height:44px}
.skip{position:absolute;left:-9999px}.skip:focus{left:16px;top:16px;background:var(--paper);padding:10px 16px;z-index:1}
footer{border-top:1px solid var(--line);color:var(--muted);font-size:14px}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`

async function main() {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..')
  const dist = join(root, 'dist')
  const { TEMPLES, DATA_LAST_REVIEWED, DATA_LAST_REVIEWED_LABEL } = await import(
    pathToFileURL(join(root, 'src/data/temples.ts')).href
  )
  if (!Array.isArray(TEMPLES) || TEMPLES.length === 0) throw new Error('No temples loaded for prerender')

  const indexPath = join(dist, 'index.html')
  const spaHtml = await readFile(indexPath, 'utf8')
  if (!spaHtml.includes('<div id="root"></div>')) throw new Error('dist/index.html #root placeholder not found')

  for (const temple of TEMPLES) {
    const dir = join(dist, 'temple', temple.id)
    await mkdir(dir, { recursive: true })
    await writeFile(
      join(dir, 'index.html'),
      renderTempleSpaPage(spaHtml, temple, { lastReviewedLabel: DATA_LAST_REVIEWED_LABEL }),
    )
  }
  await mkdir(join(dist, 'temples'), { recursive: true })
  await writeFile(join(dist, 'temples', 'index.html'), renderTemplesIndex(TEMPLES, { lastReviewedLabel: DATA_LAST_REVIEWED_LABEL }))
  await writeFile(join(dist, 'temple.css'), TEMPLE_CSS)
  await writeFile(join(dist, 'sitemap.xml'), renderSitemap(TEMPLES, DATA_LAST_REVIEWED))

  await writeFile(
    indexPath,
    spaHtml.replace('<div id="root"></div>', `<div id="root">${renderHomeFallback(TEMPLES, { lastReviewedLabel: DATA_LAST_REVIEWED_LABEL })}</div>`),
  )

  const swPath = join(dist, 'sw.js')
  const sw = await readFile(swPath, 'utf8')
  const precache = ['/', '/temples/', '/temple.css', ...TEMPLES.map((t) => `/temple/${t.id}`), ...TEMPLES.map((t) => `/temple/${t.id}/`)]
  if (!sw.includes('/*__PRECACHE__*/[]')) throw new Error('dist/sw.js precache placeholder not found')
  await writeFile(swPath, sw.replace('/*__PRECACHE__*/[]', JSON.stringify(precache)))

  console.log(`Prerendered ${TEMPLES.length} temple pages + index, sitemap, home fallback, SW precache.`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error)
    process.exit(1)
  })
}
