import { describe, expect, it } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { TEMPLES } from '../src/data/temples'
import { JAIN_TIRTHS } from '../src/data/jainTirths'
import { TEMPLE_SOURCES } from '../src/data/sources'
import { GUIDES } from '../src/data/guides/index'
import { FESTIVALS } from '../src/data/festivals'
import { groupByState, jainTirthCount } from '../src/lib/jainTirths'
import { JainTirthGroups } from '../src/components/JainTirths'
import { shareText, shortShareText } from '../src/lib/share'
// @ts-expect-error plain-JS build script, no type declarations
import { renderTemplePage, renderTemplesIndex } from '../scripts/prerender.mjs'

const host = (url: string) => new URL(url).hostname.replace(/^www\./, '')
const NEWS = /(timesofindia|indiatimes|hindustantimes|indianexpress|thehindu|ddnews|newsonair|wikipedia|jainpedia|jainqq|jainsite|jainheritagecentres|blogspot|tripadvisor)\./i

describe('Jain tirths', () => {
  it('lists 22 tirths, Shwetambar and Digambar, after the other temples', () => {
    expect(JAIN_TIRTHS).toHaveLength(22)
    expect(jainTirthCount()).toBe(22)
    expect(TEMPLES.slice(-22).map((t) => t.id)).toEqual(JAIN_TIRTHS.map((t) => t.id))
    const sects = new Set(JAIN_TIRTHS.map((t) => t.sect).filter(Boolean))
    expect([...sects].sort()).toEqual(['both', 'digambar', 'shwetambar'])
    for (const tirth of JAIN_TIRTHS) {
      expect(tirth.tradition).toBe('jain')
      expect(tirth.quotas, tirth.id).toEqual([])
      expect(tirth.reviewedOn).toBe('2026-12-31')
      expect(tirth.shortName.length, tirth.id).toBeLessThanOrEqual(22)
    }
  })

  it('names a sect only where an official page in its sources says it', () => {
    // These tirths' official pages do not state the sect, so none is shown.
    for (const id of ['mahudi', 'lodurva', 'shankheshwar', 'bawangaja', 'moodbidri', 'muktagiri', 'ranakpur']) {
      expect(JAIN_TIRTHS.find((t) => t.id === id)!.sect, id).toBeUndefined()
    }
  })

  it('rests every card and guide on official pages only', () => {
    for (const tirth of JAIN_TIRTHS) {
      const sources = TEMPLE_SOURCES[tirth.id]
      expect(sources.length, tirth.id).toBeGreaterThan(0)
      const guide = GUIDES.find((g) => g.templeId === tirth.id)
      expect(guide, tirth.id).toBeDefined()
      const all = [...sources, ...guide!.sections.flatMap((s) => s.sources)]
      for (const src of all) {
        expect(src.url, tirth.id).toMatch(/^https:\/\//)
        expect(src.url, tirth.id).not.toMatch(NEWS)
        expect(src.kind, `${tirth.id} ${src.url}`).not.toBe('press')
        // A site we could not confirm as the trust's own is always shown as listed, never as the temple.
        if (tirth.domainUnconfirmed && host(src.url) === host(tirth.officialUrl)) expect(src.kind).toBe('listed')
        if (src.kind === 'listed') expect(host(src.url)).toBe(host(tirth.officialUrl))
      }
    }
  })

  it('gives festival dates only from the official holiday list', () => {
    const mahavir = FESTIVALS.find((f) => f.id === 'mahavirJayanti')!
    expect(mahavir.start).toBe('2027-04-19')
    expect(mahavir.sourceId).toBe('dopt2027')
    for (const id of mahavir.templeIds) expect(JAIN_TIRTHS.some((t) => t.id === id), id).toBe(true)
    for (const tirth of JAIN_TIRTHS) expect(tirth.peakFestivals, tirth.id).toEqual([])
  })

  it('groups tirths by state in list order', () => {
    const groups = groupByState(JAIN_TIRTHS)
    expect(groups[0].state).toBe('Gujarat')
    expect(groups.reduce((n, g) => n + g.temples.length, 0)).toBe(22)
    expect(new Set(groups.map((g) => g.state)).size).toBe(groups.length)
    const html = renderToStaticMarkup(createElement(JainTirthGroups, { temples: JAIN_TIRTHS, onOpenTemple: () => {}, locale: 'en', t: (k: string) => k }))
    expect(html).toContain('stateGujarat')
    expect(html).toContain('stateMadhyaPradesh')
    expect(html.match(/<button/g)).toHaveLength(22)
  })

  it('renders static pages: no invented quota, the climb section, and an index section', () => {
    const palitana = JAIN_TIRTHS.find((t) => t.id === 'palitana')!
    const html = renderTemplePage(palitana, TEMPLES, { lastReviewedLabel: '31 Dec 2026', guide: GUIDES.find((g) => g.templeId === 'palitana') })
    expect(html).toContain('No official page we read lists an online darshan quota')
    expect(html).toContain('The climb and yatra route')
    const dilwara = JAIN_TIRTHS.find((t) => t.id === 'dilwara')!
    const dHtml = renderTemplePage(dilwara, TEMPLES, { lastReviewedLabel: '31 Dec 2026', guide: GUIDES.find((g) => g.templeId === 'dilwara') })
    expect(dHtml).toContain('Listed site, not confirmed as official')
    expect(dHtml).toContain('site we list, not confirmed as the trust’s own')
    const index = renderTemplesIndex(TEMPLES, { lastReviewedLabel: '31 Dec 2026' })
    expect(index).toContain('id="jain-tirths"')
    for (const tirth of JAIN_TIRTHS) expect(index).toContain(`href="/temple/${tirth.id}/"`)
  })

  it('shares the guide and official page, never a quota that does not exist', () => {
    const palitana = JAIN_TIRTHS.find((t) => t.id === 'palitana')!
    const text = shareText(palitana, undefined, new Date('2026-12-31T00:00:00Z'), 'en')
    expect(text).toContain('Jain tirth guide from official pages')
    expect(text).toContain(palitana.officialUrl)
    expect(text).not.toMatch(/quota/i)
    expect(shortShareText(palitana, undefined, 'en')).not.toMatch(/quota/i)
  })
})
