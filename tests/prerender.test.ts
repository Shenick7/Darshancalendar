import { describe, expect, it } from 'vitest'
import { DATA_LAST_REVIEWED, DATA_LAST_REVIEWED_LABEL, TEMPLES } from '../src/data/temples'
// @ts-expect-error plain-JS build script, no type declarations
import { cadenceLabel, renderHomeFallback, renderSitemap, renderTemplePage, statusLabel } from '../scripts/prerender.mjs'
import { getTemple } from '../src/data/temples'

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
      expect(html).toContain(`<link rel="canonical" href="https://darshanslot.vercel.app/temple/${temple.id}/">`)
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
    expect(xml.match(/<loc>/g)).toHaveLength(1 + 7 + 7 + TEMPLES.length * 7)
    expect(xml).toContain('https://darshanslot.vercel.app/festivals/')
    expect(xml).toContain('https://darshanslot.vercel.app/ta/festivals/')
    for (const temple of TEMPLES) expect(xml).toContain(`https://darshanslot.vercel.app/temple/${temple.id}/`)
    for (const lang of ['ta', 'te', 'hi', 'kn', 'mr', 'bn']) {
      expect(xml).toContain(`https://darshanslot.vercel.app/${lang}/temples/`)
      for (const temple of TEMPLES) expect(xml).toContain(`https://darshanslot.vercel.app/${lang}/temple/${temple.id}/`)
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
    expect(html).toContain('<link rel="canonical" href="https://darshanslot.vercel.app/ta/temple/tirumala/">')
    expect(html).toContain('hreflang="bn" href="https://darshanslot.vercel.app/bn/temple/tirumala/"')
    expect(html).toContain('hreflang="x-default" href="https://darshanslot.vercel.app/temple/tirumala/"')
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
