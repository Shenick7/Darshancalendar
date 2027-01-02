import { describe, expect, it } from 'vitest'
import { SITE_URL } from '../src/lib/site'
import { DATA_LAST_REVIEWED, DATA_LAST_REVIEWED_LABEL, TEMPLES } from '../src/data/temples'
// @ts-expect-error plain-JS build script, no type declarations
import { ITEMLIST_PLACEHOLDER, cadenceLabel, renderHomeFallback, renderItemList, renderSitemap, renderTemplePage, renderTemplesIndex, statusLabel } from '../scripts/prerender.mjs'
import { proseHi } from '../src/i18n/prose-hi'
import { readFileSync } from 'node:fs'
import { getTemple } from '../src/data/temples'
import { reportedTemple } from './fixtures/reported'

describe('prerendered temple pages', () => {
  it('every temple page is readable without JS: name, official link, disclaimer, reviewed date', () => {
    for (const temple of TEMPLES) {
      const html = renderTemplePage(temple, TEMPLES, { lastReviewedLabel: DATA_LAST_REVIEWED_LABEL })
      expect(html).toContain(temple.name.replaceAll('&', '&amp;'))
      expect(html.includes(`href="${temple.officialUrl}"`)).toBe(!temple.domainUnconfirmed)
      if (!temple.domainUnconfirmed) expect(html).toContain('rel="noopener noreferrer"')
      expect(html).toContain('independent')
      expect(html).toContain('not a government or temple-trust platform')
      expect(html).toContain(temple.reviewedOn === '2026-12-31' ? '31 Dec 2026' : DATA_LAST_REVIEWED_LABEL)
      expect(html).toContain(`<link rel="canonical" href="${SITE_URL}/temple/${temple.id}/">`)
      expect(html).toContain(temple.dressCode.slice(0, 40))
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
    const rule = reportedTemple.quotas.find((q) => q.id === 'sabarimala-makara-1')!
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
    expect(xml).toContain(`${SITE_URL}/trust/`)
    expect(xml).not.toContain('?temple=')
    expect(xml.match(/<loc>/g)).toHaveLength(3 + 7 + 7 + TEMPLES.length * 7)
    expect(xml).toContain(`${SITE_URL}/ttd-alerts/`)
    expect(xml).toContain(`${SITE_URL}/festivals/`)
    expect(xml).toContain(`${SITE_URL}/ta/festivals/`)
    for (const temple of TEMPLES) expect(xml).toContain(`${SITE_URL}/temple/${temple.id}/`)
    for (const lang of ['ta', 'te', 'hi', 'kn', 'mr', 'bn']) {
      expect(xml).toContain(`${SITE_URL}/${lang}/temples/`)
      for (const temple of TEMPLES) expect(xml).toContain(`${SITE_URL}/${lang}/temple/${temple.id}/`)
    }
  })

  it('localized temple page: native prose, canonical, hreflang, inLanguage', async () => {
    const { ta } = await import('../src/i18n/ta')
    const { namesTa } = await import('../src/i18n/names-ta')
    const { proseTa } = await import('../src/i18n/prose-ta')
    const temple = getTemple('tirumala')!
    const html = renderTemplePage(temple, TEMPLES, {
      lastReviewedLabel: DATA_LAST_REVIEWED_LABEL,
      locale: 'ta',
      dict: ta,
      names: namesTa,
      prose: proseTa,
    })
    expect(html).toContain('<html lang="ta">')
    expect(html).toContain(`<link rel="canonical" href="${SITE_URL}/ta/temple/tirumala/">`)
    expect(html).toContain(`hreflang="bn" href="${SITE_URL}/bn/temple/tirumala/"`)
    expect(html).toContain(`hreflang="x-default" href="${SITE_URL}/temple/tirumala/"`)
    expect(html).toContain(proseTa.temples.tirumala.summary.slice(0, 40))
    expect(html).toContain(proseTa.temples.tirumala.dressCode.slice(0, 40))
    expect(html).toContain('"inLanguage":"ta-IN"')
    expect(html).not.toContain('This guide page is in English')
  })

  it('home fallback links every temple guide', () => {
    const html = renderHomeFallback(TEMPLES, { lastReviewedLabel: DATA_LAST_REVIEWED_LABEL })
    for (const temple of TEMPLES) expect(html).toContain(`href="/temple/${temple.id}/"`)
  })
})

describe('home page ItemList', () => {
  it('is filled from the dataset at build time and stays valid JSON', () => {
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
    expect(html).toContain(ITEMLIST_PLACEHOLDER)
    const list = JSON.parse(`{${renderItemList(TEMPLES)}}`)
    expect(list.numberOfItems).toBe(TEMPLES.length)
    expect(list.itemListElement).toHaveLength(TEMPLES.length)
    expect(list.itemListElement[0]).toEqual({
      '@type': 'ListItem',
      position: 1,
      name: TEMPLES[0].name,
      url: `${SITE_URL}/temple/${TEMPLES[0].id}/`,
    })
  })
})

describe('temple count on static pages', () => {
  it('comes from the dataset, in English and translated pages', () => {
    const n = TEMPLES.length
    const page = renderTemplePage(TEMPLES[0], TEMPLES, { lastReviewedLabel: DATA_LAST_REVIEWED_LABEL })
    expect(page).toContain(`All ${n} temple guides`)
    expect(renderHomeFallback(TEMPLES, { lastReviewedLabel: DATA_LAST_REVIEWED_LABEL })).toContain(`for ${n} major Indian shrines`)
    const index = renderTemplesIndex(TEMPLES, { lastReviewedLabel: DATA_LAST_REVIEWED_LABEL })
    expect(index).toContain(`<title>${n} Temple Darshan Guides`)
    const hi = renderTemplesIndex(TEMPLES, { lastReviewedLabel: DATA_LAST_REVIEWED_LABEL, locale: 'hi', prose: proseHi })
    expect(hi).toContain(`${n} मंदिर दर्शन`)
    expect(hi).not.toContain('{count}')
    expect(page).not.toMatch(/\b20 (temple|major)/)
  })
})

describe('temples with no festival windows yet', () => {
  it('leave out the empty festival section', () => {
    const amarnath = TEMPLES.find((t) => t.id === 'amarnath')!
    expect(amarnath.peakFestivals).toHaveLength(0)
    const html = renderTemplePage(amarnath, TEMPLES, { lastReviewedLabel: DATA_LAST_REVIEWED_LABEL })
    expect(html).not.toContain('Peak festival windows')
    expect(renderTemplePage(TEMPLES.find((t) => t.id === 'ayodhya')!, TEMPLES, { lastReviewedLabel: DATA_LAST_REVIEWED_LABEL })).toContain('Peak festival windows')
  })
})
