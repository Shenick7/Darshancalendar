import { describe, expect, it } from 'vitest'
import { GUIDES } from '../src/data/guides/index'
import { GUIDE_TOC } from '../src/data/guides/toc'
import { GUIDE_SECTIONS } from '../src/data/guides/types'
import { TEMPLES } from '../src/data/temples'
import { renderGuide, renderTemplePage, GUIDE_SECTION_TITLES } from '../scripts/prerender.mjs'

const ORDER = GUIDE_SECTIONS.map((s) => s.id)
/** News sites, broadcasters and other non-official hosts that must never back a guide fact. */
const NOT_OFFICIAL = /(thehansindia|deccanchronicle|deccanherald|telanganatoday|timesofindia|indiatimes|hindustantimes|indianexpress|thehindu|tribuneindia|thestatesman|ddnews|ddindia|newsonair|uniindia|ptinews|aninews|devdiscourse|amarujala|lokmat|etvbharat|freepressjournal|dailypioneer|business-standard|theprint|indiatvnews|kashmirvision|northlines|wikipedia|blogspot|tripadvisor|makemytrip)\./i

describe('pilgrim guides', () => {
  it('belong to temples on the site, once each', () => {
    const ids = GUIDES.map((g) => g.templeId)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(TEMPLES.some((t) => t.id === id)).toBe(true)
  })

  it('match the small table of contents the app uses', () => {
    expect(Object.keys(GUIDE_TOC).sort()).toEqual(GUIDES.map((g) => g.templeId).sort())
    for (const g of GUIDES) expect(GUIDE_TOC[g.templeId]).toEqual(g.sections.map((s) => s.id))
  })

  it('keep sections in page order with no repeats', () => {
    for (const g of GUIDES) {
      const idx = g.sections.map((s) => ORDER.indexOf(s.id))
      expect(idx.every((i) => i >= 0)).toBe(true)
      expect([...idx].sort((a, b) => a - b)).toEqual(idx)
      expect(new Set(idx).size).toBe(idx.length)
      expect(g.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    }
  })

  it('rest only on official temple or government pages', () => {
    for (const g of GUIDES) {
      for (const sec of g.sections) {
        expect(sec.sources.length, `${g.templeId}/${sec.id}`).toBeGreaterThan(0)
        const temple = TEMPLES.find((t) => t.id === g.templeId)!
        for (const src of sec.sources) {
          if (src.kind === 'listed') {
            // Only a tirth whose own-looking site we could not confirm, and only that site, shown as such.
            expect(temple.domainUnconfirmed, `${g.templeId} listed source`).toBe(true)
            expect(new URL(src.url).hostname.replace(/^www\./, ''), `${g.templeId}/${sec.id}`).toBe(temple.officialDomain.replace(/^www\./, ''))
          } else {
            expect(['temple', 'government'], `${g.templeId}/${sec.id} ${src.url}`).toContain(src.kind)
          }
          expect(src.url).toMatch(/^https:\/\//)
          expect(src.url, `${g.templeId}/${sec.id}`).not.toMatch(NOT_OFFICIAL)
          expect(src.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/)
        }
      }
    }
  })

  it('point every sentence and answer at a source in its own section', () => {
    for (const g of GUIDES) {
      for (const sec of g.sections) {
        const items = [...(sec.paras ?? []), ...(sec.points ?? []), ...(sec.faq ?? [])]
        expect(items.length, `${g.templeId}/${sec.id}`).toBeGreaterThan(0)
        for (const item of items) {
          expect(item.src.length, `${g.templeId}/${sec.id}`).toBeGreaterThan(0)
          for (const i of item.src) expect(sec.sources[i], `${g.templeId}/${sec.id} src ${i}`).toBeDefined()
        }
        // Every listed source is used by at least one item.
        sec.sources.forEach((_, i) => expect(items.some((item) => item.src.includes(i)), `${g.templeId}/${sec.id} unused src ${i}`).toBe(true))
      }
    }
  })

  it('use no sales or hype words and no deity image links', () => {
    for (const g of GUIDES) {
      // Our own words only; source URLs are the publishers' and are not checked here.
      const text = g.sections
        .flatMap((s) => [...(s.paras ?? []), ...(s.points ?? [])].map((i) => i.text).concat((s.faq ?? []).flatMap((f) => [f.q, f.a])))
        .join('\n')
      expect(text).not.toMatch(/\b(magical|breathtaking|must-visit|best deal|book now|guaranteed)\b/i)
      expect(text).not.toMatch(/\.(jpe?g|png|webp|gif)\b/i)
      for (const s of g.sections) for (const src of s.sources) expect(src.url).not.toMatch(/\.(jpe?g|png|webp|gif)$/i)
    }
  })

  it('render with a contents list, anchors and official sources only', () => {
    const g = GUIDES[0]
    const temple = TEMPLES.find((t) => t.id === g.templeId)!
    const html = renderGuide(g, temple)
    expect(html).toContain('id="guide"')
    for (const sec of g.sections) {
      expect(html).toContain(`id="guide-${sec.id}"`)
      expect(html).toContain(`href="#guide-${sec.id}"`)
      expect(html).toContain(GUIDE_SECTION_TITLES[sec.id])
    }
    expect(html).not.toMatch(/press report/)
    const forged = { ...g, sections: [{ id: 'know', points: [{ text: 'x', src: [0] }], sources: [{ label: 'News', url: 'https://example.com', kind: 'press', checkedOn: '2026-12-31' }] }] }
    expect(renderGuide(forged, temple)).toBe('')
  })

  it('show the full guide on the English page and a link on other languages', () => {
    const g = GUIDES[0]
    const temple = TEMPLES.find((t) => t.id === g.templeId)!
    const en = renderTemplePage(temple, TEMPLES, { lastReviewedLabel: '31 Dec 2026', guide: g })
    expect(en).toContain('Pilgrim guide to')
    expect(en).toContain('href="#guide"')
    const ta = renderTemplePage(temple, TEMPLES, { lastReviewedLabel: '31 Dec 2026', guide: g, locale: 'ta' })
    expect(ta).not.toContain('Pilgrim guide to')
    expect(ta).toContain(`/temple/${temple.id}/#guide`)
    // A page rendered without a guide shows no guide block.
    const none = renderTemplePage(temple, TEMPLES, { lastReviewedLabel: '31 Dec 2026' })
    expect(none).not.toContain('id="guide"')
  })
})
