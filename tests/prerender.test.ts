import { describe, expect, it } from 'vitest'
import { DATA_LAST_REVIEWED, DATA_LAST_REVIEWED_LABEL, TEMPLES } from '../src/data/temples'
// @ts-expect-error plain-JS build script, no type declarations
import { cadenceLabel, renderHomeFallback, renderSitemap, renderTempleFallback, renderTemplePage, renderTempleSpaPage, statusLabel } from '../scripts/prerender.mjs'
import { getTemple } from '../src/data/temples'

const SPA_STUB = `<!doctype html>
<html lang="en">
  <head>
    <title>Darshan Slot — Temple Darshan Quota Calendar &amp; Official Portal Links</title>
    <meta name="description" content="Free independent India temple darshan calendar." />
    <meta property="og:title" content="Darshan Slot — Temple Darshan Quota Calendar" />
    <meta property="og:description" content="Expected IST quota countdowns for 20 major Indian shrines." />
    <meta property="og:url" content="https://darshanslot.vercel.app/" />
    <meta name="twitter:title" content="Darshan Slot — Temple Darshan Quota Calendar" />
    <meta name="twitter:description" content="Expected IST quota countdowns." />
    <link rel="canonical" href="https://darshanslot.vercel.app/" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`

describe('prerendered temple pages', () => {
  it('every temple page is readable without JS: name, official link, disclaimer, reviewed date', () => {
    for (const temple of TEMPLES) {
      const html = renderTemplePage(temple, TEMPLES, { lastReviewedLabel: DATA_LAST_REVIEWED_LABEL })
      expect(html).toContain(temple.name.replaceAll('&', '&amp;'))
      expect(html).toContain(`href="${temple.officialUrl}"`)
      expect(html).toContain('rel="noopener noreferrer"')
      expect(html).toContain('independent')
      expect(html).toContain('not a government or temple-trust platform')
      expect(html).toContain(DATA_LAST_REVIEWED_LABEL)
      expect(html).toContain(`<link rel="canonical" href="https://darshanslot.vercel.app/temple/${temple.id}">`)
      expect(html).toContain(temple.dressCode.slice(0, 40))
    }
  })

  it('SPA temple shells carry unique SEO tags and a no-JS fallback in #root', () => {
    for (const temple of TEMPLES) {
      const html = renderTempleSpaPage(SPA_STUB, temple, { lastReviewedLabel: DATA_LAST_REVIEWED_LABEL })
      expect(html).toContain(`<title>${temple.name.replaceAll('&', '&amp;')} — Darshan Quota, Dress Code &amp; Official Booking | Darshan Slot</title>`)
      expect(html).toContain(`<link rel="canonical" href="https://darshanslot.vercel.app/temple/${temple.id}" />`)
      expect(html).toContain(`<meta property="og:url" content="https://darshanslot.vercel.app/temple/${temple.id}" />`)
      expect(html).toContain('<noscript>')
      expect(html).toContain(temple.shortName.replaceAll('&', '&amp;'))
      expect(html).toContain(temple.officialDomain)
      expect(html).toContain('<div id="root">')
      expect(html).toContain('/src/main.tsx')
      const fallback = renderTempleFallback(temple, { lastReviewedLabel: DATA_LAST_REVIEWED_LABEL })
      expect(fallback).toContain(temple.dressCode.slice(0, 40))
    }
  })

  it('does not call an unconfirmed listed site the official portal', () => {
    const html = renderTemplePage(getTemple('khatu-shyam'), TEMPLES, { lastReviewedLabel: DATA_LAST_REVIEWED_LABEL })
    expect(html).toContain('Listed site, not confirmed as official')
    expect(html).not.toContain('Book only on the official portal: shrishyammandir.com')
  })

  it('never claims a confirmed release: check rules await announcement, expected rules say so', () => {
    for (const temple of TEMPLES) {
      for (const rule of temple.quotas) {
        const label = statusLabel(rule, new Date('2026-12-26T00:00:00Z'))
        expect(label.toLowerCase()).not.toContain('confirmed opening')
        if (rule.status === 'check') expect(label).toContain('Awaiting official announcement')
        else expect(label).toMatch(/Expected|passed/)
      }
    }
  })

  it('a passed fixed window is labelled passed, not upcoming', () => {
    const sabarimala = TEMPLES.find((t) => t.id === 'sabarimala')!
    const rule = sabarimala.quotas.find((q) => q.id === 'sabarimala-makara-1')!
    expect(statusLabel(rule, new Date('2026-12-27T00:00:00Z'))).toContain('has passed')
    expect(statusLabel(rule, new Date('2026-12-25T00:00:00Z'))).toContain('not yet an official announcement')
    expect(cadenceLabel(rule)).toContain('26 December 2026')
  })

  it('check rules publish no guessed release time', () => {
    const ayodhya = TEMPLES.find((t) => t.id === 'ayodhya')!
    for (const rule of ayodhya.quotas) expect(cadenceLabel(rule)).toContain('No confirmed release')
  })

  it('sitemap lists real crawlable URLs only, no query duplicates', () => {
    const xml = renderSitemap(TEMPLES, DATA_LAST_REVIEWED)
    expect(xml).not.toContain('?temple=')
    expect(xml.match(/<loc>/g)).toHaveLength(TEMPLES.length + 2)
    for (const temple of TEMPLES) expect(xml).toContain(`https://darshanslot.vercel.app/temple/${temple.id}`)
  })

  it('home fallback links every temple guide', () => {
    const html = renderHomeFallback(TEMPLES, { lastReviewedLabel: DATA_LAST_REVIEWED_LABEL })
    for (const temple of TEMPLES) expect(html).toContain(`href="/temple/${temple.id}"`)
  })
})
