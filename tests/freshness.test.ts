import { describe, expect, it } from 'vitest'
import { TEMPLES } from '../src/data/temples'
import { STALE_AFTER_DAYS, TEMPLE_SOURCES, daysSince, sourcesFor } from '../src/data/sources'
// @ts-expect-error plain ESM script without type declarations
import { diffLines, extractText, fingerprint, offlineFindings, renderChanges, renderStanding, stableLines, ttdLatestUpdates, watchList } from '../scripts/check-sources.mjs'

describe('temple sources', () => {
  it('every temple has a last-checked date and at least one https source', () => {
    for (const temple of TEMPLES) {
      expect(temple.reviewedOn, temple.id).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      const sources = sourcesFor(temple.id)
      expect(sources.length, temple.id).toBeGreaterThan(0)
      for (const source of sources) {
        expect(source.url, temple.id).toMatch(/^https:\/\//)
        expect(source.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      }
    }
    expect(Object.keys(TEMPLE_SOURCES).sort()).toEqual(TEMPLES.map((t) => t.id).sort())
  })

  it('never labels a press report or an unconfirmed site as the temple', () => {
    for (const sources of Object.values(TEMPLE_SOURCES)) {
      for (const source of sources) {
        if (/press|times|india tv|hans|chronicle|onmanorama|kaumudi|lalluram|odishatv|theprint|ani|jagran|business today/i.test(source.label)) {
          expect(['press', 'government'], source.label).toContain(source.kind)
        }
      }
    }
    const khatu = sourcesFor('khatu-shyam')
    expect(khatu.find((s) => s.url.includes('shrishyammandir.com'))?.kind).toBe('listed')
    expect(khatu.some((s) => s.kind === 'temple')).toBe(false)
  })

  it('counts days in IST', () => {
    expect(daysSince('2026-12-27', new Date('2026-12-27T00:30:00+05:30'))).toBe(0)
    expect(daysSince('2026-12-27', new Date('2027-02-10T12:00:00+05:30'))).toBe(45)
    expect(STALE_AFTER_DAYS).toBe(45)
  })
})

describe('daily freshness check', () => {
  it('reads visible text and drops scripts, styles and markup', () => {
    const html = '<html><head><style>p{}</style><script>var x = 1</script></head><body><h1>Timings</h1><p>Darshan 6:00 AM &ndash; 10:00 PM</p><!-- hidden --><div>Aarti&nbsp;7 PM</div></body></html>'
    expect(extractText(html).split('\n')).toEqual(['Timings', 'Darshan 6:00 AM – 10:00 PM', 'Aarti 7 PM'])
  })

  it('ignores clocks, counters and copyright lines so they do not look like changes', () => {
    const a = stableLines('Darshan 6 AM\n10:42:07 PM\nVisitors: 10234\n© 2026 Trust')
    const b = stableLines('Darshan 6 AM\n10:43:55 PM\nVisitors: 10301\n© 2027 Trust')
    expect(a).toEqual(['Darshan 6 AM'])
    expect(fingerprint(a)).toBe(fingerprint(b))
  })

  it('reports the lines that changed, capped', () => {
    const diff = diffLines(['Quota for March on 24 Dec', 'Rooms'], ['Quota for April on 24 Jan', 'Rooms'])
    expect(diff.added).toEqual(['Quota for April on 24 Jan'])
    expect(diff.removed).toEqual(['Quota for March on 24 Dec'])
    const many = diffLines([], Array.from({ length: 20 }, (_, i) => `line ${i}`), 5)
    expect(many.added).toHaveLength(5)
    expect(many.moreAdded).toBe(15)
  })

  it('keeps only TTD’s Latest Updates notices', () => {
    const lines = ['Pilgrim Services', 'Arjitha Sevas', 'Latest Updates', 'Homam tickets for January-2027 from 25.12.2026, 10.00 AM', 'Copyright © 2026 Tirumala Tirupati Devasthanams']
    expect(ttdLatestUpdates(lines)).toEqual(['Homam tickets for January-2027 from 25.12.2026, 10.00 AM'])
  })

  it('flags passed one-off openings, ended festival windows and old check dates, without the network', () => {
    const later = new Date('2027-03-01T06:00:00+05:30')
    const findings = offlineFindings({ temples: TEMPLES, sources: TEMPLE_SOURCES, staleAfterDays: STALE_AFTER_DAYS, now: later })
    const kinds = new Set(findings.map((f: { kind: string }) => f.kind))
    expect(kinds.has('old-check')).toBe(true)
    expect(kinds.has('passed-opening')).toBe(true)
    expect(kinds.has('ended-festival')).toBe(true)
    // Today the data is fresh: nothing old.
    const today = offlineFindings({ temples: TEMPLES, sources: TEMPLE_SOURCES, staleAfterDays: STALE_AFTER_DAYS, now: new Date('2026-12-27T12:00:00+05:30') })
    expect(today.filter((f: { kind: string }) => f.kind === 'old-check' || f.kind === 'old-source')).toEqual([])
  })

  it('watches official pages and portals once each, never press pages', () => {
    const pages = watchList({ temples: TEMPLES, sources: TEMPLE_SOURCES })
    const urls = pages.map((p: { url: string }) => p.url)
    expect(new Set(urls).size).toBe(urls.length)
    expect(urls).toContain('https://ttdevasthanams.ap.gov.in')
    expect(urls.some((u: string) => /thehansindia|indiatvnews|onmanorama/.test(u))).toBe(false)
  })

  it('writes an issue body and a change comment a person can act on', () => {
    const now = new Date('2026-12-28T00:30:00Z')
    const standing = renderStanding([{ kind: 'old-check', templeId: 'x', text: 'X: last checked long ago.' }], [{ url: 'https://a.example', label: 'A', reason: 'HTTP 503' }], now, 40)
    expect(standing).toContain('- [ ] X: last checked long ago.')
    expect(standing).toContain('never changes a temple fact on the site')
    expect(renderChanges([], now)).toBe('')
    const comment = renderChanges([{ url: 'https://a.example', label: 'A', temples: ['tirumala'], diff: { added: ['new notice'], removed: [], moreAdded: 0, moreRemoved: 0 } }], now)
    expect(comment).toContain('- added: new notice')
    expect(comment).toContain('not instructions')
  })
})

describe('guide page status for a date the temple published', () => {
  it('says Confirmed, not reported', async () => {
    // @ts-expect-error plain ESM script without type declarations
    const { statusBlock } = await import('../scripts/prerender.mjs')
    const seva = TEMPLES.find((t) => t.id === 'tirumala')!.quotas.find((q) => q.id === 'ttd-general-seva')!
    const html = statusBlock(seva, new Date('2026-12-27T06:00:00Z'), { label: 'Status:' })
    expect(html).toContain('Confirmed: The temple authority has published this date and time.')
    expect(html).not.toContain('reported/pattern')
  })
})
