import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import { TEMPLES } from '../src/data/temples'
import { ALERTS_CHECKED_ON, HILL_ALERTS, alertWatchList, hillAlertsFor } from '../src/data/hillAlerts'
import { HillAlerts } from '../src/components/HillAlerts'
import { en } from '../src/i18n/en'
import { ta } from '../src/i18n/ta'
import { te } from '../src/i18n/te'
import { hi } from '../src/i18n/hi'
import { kn } from '../src/i18n/kn'
import { mr } from '../src/i18n/mr'
import { bn } from '../src/i18n/bn'
import { makeTranslator } from '../src/i18n'
// @ts-expect-error plain ESM script without type declarations
import { alertOnlyPages, renderStanding } from '../scripts/check-sources.mjs'

/** Only the government, IMD, NDMA and shrine-board hosts the owner's "official only" rule allows. */
const OFFICIAL_HOST = /^https:\/\/(mausam\.imd\.gov\.in|sachet\.ndma\.gov\.in|[a-z0-9.-]+\.uk\.gov\.in|www\.maavaishnodevi\.org|jksasb\.nic\.in|sabarimala\.kerala\.gov\.in|keralapolice\.gov\.in)(\/|$)/

const KEYS = ['haTitle', 'haIntro', 'haArea', 'haWeather', 'haRoute', 'haAll', 'haNoteSeason', 'haNotePdf', 'haNoteNowcast', 'haEmergency', 'haFoot'] as const

describe('hill shrine alert links', () => {
  it('cover only temples on the site, each with official weather and the NDMA alerts portal', () => {
    const ids = new Set(TEMPLES.map((t) => t.id))
    for (const [id, entry] of Object.entries(HILL_ALERTS)) {
      expect(ids.has(id), id).toBe(true)
      expect(entry.area.length, id).toBeGreaterThan(3)
      expect(entry.links.some((l) => l.kind === 'weather' && l.publisher === 'IMD'), id).toBe(true)
      expect(entry.links.some((l) => l.url === 'https://sachet.ndma.gov.in'), id).toBe(true)
    }
    for (const id of ['kedarnath-badrinath', 'vaishno-devi', 'amarnath', 'sabarimala']) expect(hillAlertsFor(id), id).toBeDefined()
    expect(hillAlertsFor('kashi')).toBeUndefined()
  })

  it('link only to official pages, with a date and no duplicates per temple', () => {
    for (const [id, entry] of Object.entries(HILL_ALERTS)) {
      const urls = entry.links.map((l) => l.url)
      expect(new Set(urls).size, id).toBe(urls.length)
      for (const link of entry.links) {
        expect(link.url, `${id}: ${link.url}`).toMatch(OFFICIAL_HOST)
        expect(link.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/)
        expect(link.label).not.toMatch(/[<>]/)
      }
    }
    expect(ALERTS_CHECKED_ON).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  it('show no forecast or warning text of our own', () => {
    // Labels name the page; they never say what the weather is.
    const claim = /\b(sunny|clear|rain(s|ing|y)?|snow(fall|ing)?|heavy|safe|open now|closed|red alert|orange alert|yellow alert)\b/i
    for (const entry of Object.values(HILL_ALERTS)) for (const link of entry.links) expect(link.label, link.label).not.toMatch(claim)
  })

  it('give the four-a-day check each page once, skipping pages it already watches', () => {
    const list = alertWatchList()
    expect(new Set(list.map((p) => p.url)).size).toBe(list.length)
    const sachet = list.find((p) => p.url === 'https://sachet.ndma.gov.in')
    expect(sachet?.temples.length).toBe(Object.keys(HILL_ALERTS).length)
    const watched = [{ url: 'https://jksasb.nic.in/Yatra-Advisory.html' }]
    const only = alertOnlyPages(list, watched)
    expect(only.some((p: { url: string }) => p.url === 'https://jksasb.nic.in/Yatra-Advisory.html')).toBe(false)
    expect(only.length).toBe(list.length - 1)
  })

  it('list a link that stopped loading in the data-check issue, separately from temple sources', () => {
    const now = new Date('2026-12-31T06:30:00Z')
    const standing = renderStanding([], [], now, 40, undefined, [{ url: 'https://mausam.imd.gov.in/amarnath', label: 'IMD, Amarnath Yatra weather map', reason: 'HTTP 503' }])
    expect(standing).toContain('Weather and route alert links that did not load today')
    expect(standing).toContain('https://mausam.imd.gov.in/amarnath (HTTP 503)')
    expect(standing).not.toContain('Nothing due today.')
    expect(renderStanding([], [], now, 40)).toContain('Nothing due today.')
  })
})

describe('hill alerts box', () => {
  it('is translated in every language, keeping its placeholders', () => {
    for (const [code, dict] of Object.entries({ ta, te, hi, kn, mr, bn })) {
      for (const key of KEYS) {
        expect(dict[key], `${code}.${key}`).toBeTruthy()
        expect(dict[key], `${code}.${key}`).not.toBe(en[key])
        for (const ph of en[key].match(/\{\w+\}/g) ?? []) expect(dict[key], `${code}.${key}`).toContain(ph)
        expect(dict[key], `${code}.${key}`).toContain(key === 'haEmergency' ? '112' : '')
      }
    }
  })

  it('renders official links that open in a new tab, the 112 line and the date, and nothing for other temples', () => {
    const t = makeTranslator('en')
    const kedar = TEMPLES.find((x) => x.id === 'kedarnath-badrinath')!
    const html = renderToStaticMarkup(createElement(HillAlerts, { temple: kedar, locale: 'en', t }))
    expect(html).toContain('Weather and route alerts')
    expect(html).toContain('Rudraprayag and Chamoli, Uttarakhand')
    expect(html).toContain('href="https://mausam.imd.gov.in/responsive/chardham_sector_nowcast.php"')
    expect(html).toContain('rel="noopener noreferrer"')
    expect(html).toContain('call 112')
    expect(html).toContain('31 Dec 2026')
    const links = html.match(/<a /g) ?? []
    expect(links.length).toBe(HILL_ALERTS['kedarnath-badrinath'].links.length)
    const kashi = TEMPLES.find((x) => x.id === 'kashi')!
    expect(renderToStaticMarkup(createElement(HillAlerts, { temple: kashi, locale: 'en', t }))).toBe('')
  })
})

describe('hill alerts on the static temple pages', () => {
  it('render the same official links, escaped, in the chosen language', async () => {
    // @ts-expect-error plain ESM script without type declarations
    const { renderHillAlerts } = await import('../scripts/prerender.mjs')
    const html: string = renderHillAlerts(HILL_ALERTS.sabarimala, { t: (k: keyof typeof hi) => hi[k], checkedOn: ALERTS_CHECKED_ON, locale: 'hi' })
    expect(html).toContain(hi.haTitle)
    expect(html).toContain('href="https://mausam.imd.gov.in/thiruvananthapuram/mcdata/sabarimala_forecast.pdf"')
    expect(html).toContain('112')
    expect((html.match(/<a /g) ?? []).length).toBe(HILL_ALERTS.sabarimala.links.length)
    expect(renderHillAlerts(undefined, { t: (k: keyof typeof en) => en[k], checkedOn: ALERTS_CHECKED_ON })).toBe('')
  })
})
