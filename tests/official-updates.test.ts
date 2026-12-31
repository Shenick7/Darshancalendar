import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { TEMPLES } from '../src/data/temples'
import { TEMPLE_SOURCES } from '../src/data/sources'
import { DRESS_RULES, PUBLISHED_HOURS, VISIT_RULES } from '../src/data/devotee'
import {
  BUSY_PAGE_DAYS,
  EMPTY_LOG,
  MAX_LINE,
  cleanLine,
  isNoise,
  istDay,
  logNeedsWrite,
  officialPagesFor,
  readsLikeNotice,
  recordUpdates,
  stepPage,
  templeUpdates,
  type OfficialUpdatesLog,
  type PageChange,
} from '../src/lib/officialUpdates'
// @ts-expect-error plain ESM script without type declarations
import { renderStanding } from '../scripts/check-sources.mjs'
// @ts-expect-error plain ESM script without type declarations
import { renderOfficialUpdates, renderTemplePage } from '../scripts/prerender.mjs'
import { en } from '../src/i18n/en'

const EXTRA = [...DRESS_RULES, ...PUBLISHED_HOURS, ...VISIT_RULES].map((e) => ({ templeId: e.templeId, source: e.source }))
const H = 3_600_000
const D = 24 * H
const t0 = new Date('2027-01-01T00:30:00Z') // 6 AM IST

function run(prev: Parameters<typeof stepPage>[0], lines: string[], at: Date) {
  const step = stepPage(prev, lines, at)
  return { step, state: { lines, readAt: at.toISOString(), memory: step.memory } }
}

describe('which pages count as official', () => {
  it('keeps temple and government pages, drops news and unconfirmed sites', () => {
    const temple = { id: 'x', shortName: 'X', officialUrl: 'https://x.example/', domainUnconfirmed: false }
    const pages = officialPagesFor(
      temple,
      [
        { label: 'Trust notice', url: 'https://x.example/notice', kind: 'temple', checkedOn: '2026-12-31' },
        { label: 'State tourism', url: 'https://state.gov.example/x', kind: 'government', checkedOn: '2026-12-31' },
        { label: 'Newspaper', url: 'https://news.example/x', kind: 'press', checkedOn: '2026-12-31' },
        { label: 'Listed site', url: 'https://listed.example/', kind: 'listed', checkedOn: '2026-12-31' },
        { label: 'Not https', url: 'http://x.example/old', kind: 'temple', checkedOn: '2026-12-31' },
      ],
      [{ templeId: 'x', source: { label: 'Dress code', url: 'https://x.example/dress', kind: 'temple', checkedOn: '2026-12-31' } }],
    )
    expect(pages.map((p) => p.url)).toEqual(['https://x.example/notice', 'https://state.gov.example/x', 'https://x.example/dress', 'https://x.example/'])
    expect(officialPagesFor({ ...temple, domainUnconfirmed: true }, [], []).length).toBe(0)
  })

  it('never lists a press or unconfirmed page for any temple on the site', () => {
    for (const temple of TEMPLES) {
      for (const page of officialPagesFor(temple, TEMPLE_SOURCES[temple.id], EXTRA)) {
        const source = [...(TEMPLE_SOURCES[temple.id] ?? []), ...EXTRA.filter((e) => e.templeId === temple.id).map((e) => e.source)].find((s) => s.url === page.url)
        if (source) expect(['temple', 'government'], `${temple.id} ${page.url}`).toContain(source.kind)
        else expect(page.url).toBe(temple.officialUrl)
      }
    }
  })
})

describe('which lines count as news', () => {
  it('reads quota, booking, timing and closure lines as notices', () => {
    expect(readsLikeNotice('Release of Special Entry Darshan quota for April 2027 on 24 January')).toBe(true)
    expect(readsLikeNotice('Temple will remain closed on 3 March due to lunar eclipse')).toBe(true)
    expect(readsLikeNotice('ఏప్రిల్ నెల దర్శన కోటా విడుదల')).toBe(true)
  })

  it('ignores counters, weather, dates, headlines, hymns and travel questions seen in the check so far', () => {
    for (const line of [
      '282230722',
      'Temp: 22.95&deg;C, Humidity: 73&deg;C',
      'Wednesday, December 30, 2026',
      'Minister Gulabrao Patil Visits Shri Saibaba Samadhi; Felicitated by Sansthan',
      'ਮੇਰਾ ਲਾਗੋ ਰਾਮ ਸਿਉ ਹੇਤੁ ॥ ਸਤਿਗੁਰੁ ਮੇਰਾ ਸਦਾ ਸਹਾਈ',
      'Where can I see Uru-making in Kerala?',
      'Visitors today 10234',
    ]) {
      expect(readsLikeNotice(line), line).toBe(false)
    }
    expect(isNoise('29/12/26 | 8:51 pm')).toBe(true)
  })

  it('quotes plain, short text only', () => {
    expect(cleanLine('  Quota\u0000 notice\u202e  out  ')).toBe('Quota notice out')
    expect(cleanLine('x'.repeat(500)).length).toBe(MAX_LINE)
  })
})

describe('the check’s memory of a page', () => {
  const base = ['Home', 'Online booking', 'Darshan timings: 6 AM to 9 PM']
  const notice = 'Notice: Special Entry Darshan quota for April 2027 released on 24 Jan at 10 AM'

  it('reports nothing while warming up, even for a notice', () => {
    let { state } = run({ lines: base, readAt: new Date(t0.getTime() - 6 * H).toISOString() }, base, t0)
    const r = run(state, [...base, notice], new Date(t0.getTime() + 6 * H))
    state = r.state
    const r2 = run(state, [...base, notice], new Date(t0.getTime() + 12 * H))
    expect(r.step.added).toEqual([])
    expect(r2.step.added).toEqual([])
  })

  it('confirms a new notice at the next read and dates it to the first sighting', () => {
    let state: Parameters<typeof stepPage>[0] = { lines: base, readAt: t0.toISOString() }
    for (let i = 1; i <= 13; i++) state = run(state, base, new Date(t0.getTime() + i * 6 * H)).state // 3+ days of base
    const seenAt = new Date(t0.getTime() + 14 * 6 * H)
    const first = run(state, [...base, notice], seenAt)
    expect(first.step.added).toEqual([])
    const second = run(first.state, [...base, notice], new Date(seenAt.getTime() + 6 * H))
    expect(second.step.added).toEqual([{ line: notice, at: seenAt.toISOString() }])
    const third = run(second.state, [...base, notice], new Date(seenAt.getTime() + 12 * H))
    expect(third.step.added).toEqual([])
  })

  it('drops a line that shows for one read only, and never reports a line seen before', () => {
    let state: Parameters<typeof stepPage>[0] = { lines: base, readAt: t0.toISOString() }
    const rotating = 'Is there any dress code for Guruvayur temple?'
    for (let i = 1; i <= 13; i++) state = run(state, i % 3 ? base : [...base, rotating], new Date(t0.getTime() + i * 6 * H)).state
    let at = new Date(t0.getTime() + 14 * 6 * H)
    const blip = run(state, [...base, notice], at)
    at = new Date(at.getTime() + 6 * H)
    const gone = run(blip.state, base, at)
    expect(gone.step.added).toEqual([])
    at = new Date(at.getTime() + 6 * H)
    const back = run(gone.state, [...base, rotating], at)
    at = new Date(at.getTime() + 6 * H)
    const again = run(back.state, [...base, rotating], at)
    expect(again.step.added).toEqual([])
  })

  it('reports a long-standing notice taken off, after it stays gone for a read', () => {
    const closure = 'Darshan closed on 3 March for the eclipse'
    let state: Parameters<typeof stepPage>[0] = { lines: [...base, closure], readAt: t0.toISOString() }
    for (let i = 1; i <= 16; i++) state = run(state, [...base, closure], new Date(t0.getTime() + i * 6 * H)).state
    const at = new Date(t0.getTime() + 17 * 6 * H)
    const first = run(state, base, at)
    expect(first.step.removed).toEqual([])
    const second = run(first.state, base, new Date(at.getTime() + 6 * H))
    expect(second.step.removed).toEqual([{ line: closure, at: at.toISOString() }])
  })

  it('forgets lines after 30 days so memory stays small', () => {
    const old = run({ lines: ['Old line about booking'], readAt: t0.toISOString() }, ['Old line about booking'], t0).state
    const later = run(old, ['Home'], new Date(t0.getTime() + 31 * D))
    expect(Object.keys(later.step.memory.seen)).toHaveLength(1)
  })
})

describe('the published log', () => {
  const change = (url: string, at: Date, added = ['New darshan quota notice for April']): PageChange => ({
    url,
    label: 'TTD booking portal, latest updates',
    templeIds: ['tirumala'],
    added: added.map((line) => ({ line, at: at.toISOString() })),
    removed: [],
  })

  it('adds a dated entry, merges the same page and day, and keeps the start date', () => {
    const first = recordUpdates(EMPTY_LOG, [change('https://ttdevasthanams.ap.gov.in', t0)], t0)
    expect(first.written).toBe(1)
    expect(first.log.startedOn).toBe('2027-01-01')
    expect(first.log.updates[0]).toMatchObject({ day: '2027-01-01', url: 'https://ttdevasthanams.ap.gov.in', added: ['New darshan quota notice for April'] })
    const second = recordUpdates(first.log, [change('https://ttdevasthanams.ap.gov.in', new Date(t0.getTime() + 6 * H), ['Second quota release note'])], new Date(t0.getTime() + 6 * H))
    expect(second.log.updates).toHaveLength(1)
    expect(second.log.updates[0].added).toEqual(['New darshan quota notice for April', 'Second quota release note'])
    expect(second.log.startedOn).toBe('2027-01-01')
  })

  it('holds back a page that keeps changing, and prunes entries older than 30 days', () => {
    let log: OfficialUpdatesLog = EMPTY_LOG
    for (let i = 0; i < BUSY_PAGE_DAYS + 1; i++) {
      const at = new Date(t0.getTime() + i * D)
      const result = recordUpdates(log, [change('https://busy.example/', at, [`Booking note ${i}`])], at)
      log = result.log
      if (i >= BUSY_PAGE_DAYS - 1) expect(result.busy).toEqual(['https://busy.example/'])
    }
    expect(log.updates).toHaveLength(BUSY_PAGE_DAYS - 1)
    const late = recordUpdates(log, [], new Date(t0.getTime() + 40 * D))
    expect(late.log.updates).toHaveLength(0)
  })

  it('writes the file on a change or the first run of a new day only', () => {
    const a = recordUpdates(EMPTY_LOG, [], t0).log
    expect(logNeedsWrite(EMPTY_LOG, a, t0)).toBe(true)
    const b = recordUpdates(a, [], new Date(t0.getTime() + 6 * H)).log
    expect(logNeedsWrite(a, b, new Date(t0.getTime() + 6 * H))).toBe(false)
    const c = recordUpdates(b, [change('https://ttdevasthanams.ap.gov.in', new Date(t0.getTime() + 12 * H))], new Date(t0.getTime() + 12 * H)).log
    expect(logNeedsWrite(b, c, new Date(t0.getTime() + 12 * H))).toBe(true)
    const nextDay = new Date(t0.getTime() + D)
    expect(logNeedsWrite(c, recordUpdates(c, [], nextDay).log, nextDay)).toBe(true)
  })

  it('the log in the repo is valid and lists only official pages', () => {
    const log = JSON.parse(readFileSync('src/data/official-updates.json', 'utf8')) as OfficialUpdatesLog
    expect(Array.isArray(log.updates)).toBe(true)
    const official = new Set(TEMPLES.flatMap((temple) => officialPagesFor(temple, TEMPLE_SOURCES[temple.id], EXTRA).map((p) => p.url)))
    for (const u of log.updates) expect(official.has(u.url), u.url).toBe(true)
  })
})

describe('what a temple page shows', () => {
  const pages = [{ url: 'https://ttdevasthanams.ap.gov.in', label: 'TTD booking portal, latest updates' }]
  const log: OfficialUpdatesLog = {
    startedOn: '2026-12-20',
    lastCheck: '2027-01-05T00:30:00Z',
    updates: [
      { day: '2027-01-04', url: 'https://ttdevasthanams.ap.gov.in', label: 'old label', templeIds: ['tirumala'], added: ['April quota release on 24 Jan'], removed: [] },
      { day: '2027-01-04', url: 'https://news.example/x', label: 'News', templeIds: ['tirumala'], added: ['Booking rumour'], removed: [] },
      { day: '2027-01-04', url: 'https://ttdevasthanams.ap.gov.in', label: 'x', templeIds: ['shirdi'], added: ['Other temple booking'], removed: [] },
      { day: '2026-12-21', url: 'https://ttdevasthanams.ap.gov.in', label: 'x', templeIds: ['tirumala'], added: ['Older quota note'], removed: [] },
    ],
  }

  it('shows this week’s official lines for this temple only, with our own page name', () => {
    const view = templeUpdates(log, 'tirumala', pages, new Date('2027-01-05T06:00:00Z'))
    expect(view.state).toBe('ok')
    expect(view.items).toEqual([{ day: '2027-01-04', url: 'https://ttdevasthanams.ap.gov.in', label: 'TTD booking portal, latest updates', added: ['April quota release on 24 Jan'], removed: [], many: false }])
  })

  it('says when the week was quiet, when it last saw a change, and when the check has gone quiet', () => {
    const quiet = templeUpdates(log, 'tirumala', pages, new Date('2027-01-12T01:00:00Z'))
    expect(quiet.items).toEqual([])
    expect(quiet.state).toBe('stale')
    const fresh = templeUpdates({ ...log, lastCheck: '2027-01-12T00:30:00Z' }, 'tirumala', pages, new Date('2027-01-12T01:00:00Z'))
    expect(fresh.state).toBe('ok')
    expect(fresh.lastSeen).toBe('2027-01-04')
    expect(templeUpdates(EMPTY_LOG, 'tirumala', pages, new Date()).state).toBe('starting')
    expect(templeUpdates({ startedOn: '2027-01-12', lastCheck: '2027-01-12T00:30:00Z', updates: [] }, 'tirumala', pages, new Date('2027-01-12T01:00:00Z')).state).toBe('starting')
  })

  it('survives a broken log', () => {
    expect(templeUpdates({ updates: [{ day: 'x' }, null, 3] }, 'tirumala', pages, new Date()).items).toEqual([])
    expect(templeUpdates(null, 'tirumala', pages, new Date()).state).toBe('starting')
  })

  it('renders quoted, escaped lines on the static page', () => {
    const view = templeUpdates(
      { ...log, updates: [{ ...log.updates[0], added: ['<script>alert(1)</script> quota'] }] },
      'tirumala',
      pages,
      new Date('2027-01-05T06:00:00Z'),
    )
    const html = renderOfficialUpdates(view, { t: (k: keyof typeof en) => en[k] })
    expect(html).toContain('&lt;script&gt;')
    expect(html).not.toContain('<script>')
    expect(html).toContain('<blockquote cite="https://ttdevasthanams.ap.gov.in">')
    expect(html).toContain('What changed this week')
    const tirumala = TEMPLES.find((x) => x.id === 'tirumala')!
    const page = renderTemplePage(tirumala, TEMPLES, { updates: view, enDict: en, sources: TEMPLE_SOURCES.tirumala })
    expect(page).toContain('id="what-changed"')
    expect(page.indexOf('id="what-changed"')).toBeLessThan(page.indexOf('Before you go'))
  })
})

describe('the check workflow', () => {
  it('commits only the log file, from main, and refuses anything else', () => {
    const yml = readFileSync('.github/workflows/data-freshness.yml', 'utf8')
    expect(yml).toContain('--updates src/data/official-updates.json')
    expect(yml).toContain("if: github.ref == 'refs/heads/main'")
    expect(yml).toContain('Refusing to commit')
    expect(yml).toMatch(/git add -- "\$log"/)
    expect(yml).not.toMatch(/git add (-A|\.|--all)/)
  })

  it('reports the log in the data-check issue', () => {
    const text = renderStanding([], [], new Date('2027-01-01T00:30:00Z'), 70, { written: 1, busy: ['https://busy.example/'] })
    expect(text).toContain('"What changed this week" log')
    expect(text).toContain('https://busy.example/')
  })
})

it('IST day rolls over at local midnight', () => {
  expect(istDay(new Date('2026-12-31T18:29:00Z'))).toBe('2026-12-31')
  expect(istDay(new Date('2026-12-31T18:31:00Z'))).toBe('2027-01-01')
})
