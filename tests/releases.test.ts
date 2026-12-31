import { describe, expect, it } from 'vitest'
import { TEMPLES } from '../src/data/temples'
import { istWallTimeToUtc } from '../src/lib/ist'
import { awaitingAnnouncements, groupByIstDate, monthGrid, monthRange, releasesBetween } from '../src/lib/releases'
import { formatReviewedOn, quotaTrust, releaseState } from '../src/lib/trust'
import { reportedTemple } from './fixtures/reported'

const now = istWallTimeToUtc(2026, 12, 25, 18, 0)

describe('release calendar', () => {
  it('lists TTD monthly releases for January 2027 on the expected IST days', () => {
    const { from, to } = monthRange(2027, 1)
    const events = releasesBetween(TEMPLES, from, to, now)
    const ttd = events.filter((event) => event.templeId === 'tirumala')
    expect(ttd).toHaveLength(9)
    expect(ttd.map((event) => event.istDate)).toEqual([
      '2027-01-19', '2027-01-22', '2027-01-22', '2027-01-23', '2027-01-23', '2027-01-23', '2027-01-24', '2027-01-24', '2027-01-25',
    ])
    expect(ttd.filter((event) => event.ruleId !== 'ttd-homam').every((event) => event.forLabel === 'April 2027')).toBe(true)
    expect(ttd.find((event) => event.ruleId === 'ttd-homam')?.forLabel).toBe('February 2027')
    expect(ttd.every((event) => event.trust.kind === 'expected')).toBe(true)
  })

  it('keeps the 10:00 AM IST opening at 04:30 UTC (no timezone drift)', () => {
    const { from, to } = monthRange(2027, 1)
    const sed = releasesBetween(TEMPLES, from, to, now).find((event) => event.ruleId === 'ttd-sed')!
    expect(sed.opensAt.toISOString()).toBe('2027-01-24T04:30:00.000Z')
  })

  it('marks press-reported dates as Reported, never Confirmed', () => {
    const { from, to } = monthRange(2026, 12)
    const sabari = releasesBetween([reportedTemple], from, to, now).filter((event) => event.templeId === 'sabarimala')
    expect(sabari.length).toBeGreaterThan(0)
    expect(sabari.every((event) => event.trust.kind === 'reported')).toBe(true)
  })

  it('never calendars daily or undated rules', () => {
    const events = releasesBetween(TEMPLES, istWallTimeToUtc(2027, 1, 1, 0, 0), istWallTimeToUtc(2027, 3, 1, 0, 0), now)
    const ids = new Set(events.map((event) => event.ruleId))
    for (const temple of TEMPLES) {
      for (const rule of temple.quotas) {
        if (rule.status === 'check' || rule.cadence.kind === 'daily' || rule.cadence.kind === 'daysAhead') {
          expect(ids.has(rule.id)).toBe(false)
        }
      }
    }
    expect(awaitingAnnouncements(TEMPLES).length).toBeGreaterThan(10)
  })

  it('crosses the year boundary and clamps short months', () => {
    const events = releasesBetween(TEMPLES, istWallTimeToUtc(2026, 12, 1, 0, 0), istWallTimeToUtc(2027, 3, 1, 0, 0), now)
    const months = new Set(events.filter((e) => e.ruleId === 'ttd-arjitha').map((e) => e.istDate.slice(0, 7)))
    expect([...months]).toEqual(['2026-12', '2027-01', '2027-02'])
    expect(groupByIstDate(events)[0].date <= groupByIstDate(events).at(-1)!.date).toBe(true)
  })

  it('builds Sunday-first month grids, including leap February', () => {
    const feb2028 = monthGrid(2028, 2)
    const days = feb2028.flat().filter(Boolean)
    expect(days).toHaveLength(29)
    expect(feb2028[0].findIndex(Boolean)).toBe(2) // 1 Feb 2028 is a Tuesday
    expect(monthGrid(2027, 2).flat().filter(Boolean)).toHaveLength(28)
    for (const week of monthGrid(2027, 1)) expect(week).toHaveLength(7)
  })
})

describe('trust labels', () => {
  it('maps evidence to plain labels', () => {
    expect(quotaTrust({ status: 'check' }).label).toBe('Awaiting official announcement')
    expect(quotaTrust({ status: 'expected', sourceKind: 'official-notice' }).kind).toBe('confirmed')
    expect(quotaTrust({ status: 'expected', sourceKind: 'past-official-notices' }).kind).toBe('expected')
    expect(quotaTrust({ status: 'expected', sourceKind: 'news-report' }).kind).toBe('reported')
  })

  it('every dated rule says what its date rests on', () => {
    for (const temple of TEMPLES) {
      for (const rule of temple.quotas) {
        if (rule.status === 'expected') {
          expect(rule.sourceKind, rule.id).toBeDefined()
          expect(rule.source, rule.id).toBeTruthy()
        }
      }
    }
  })

  it('moves through upcoming, soon, opened and closed', () => {
    const opens = istWallTimeToUtc(2027, 1, 24, 10, 0)
    const h = 60 * 60 * 1000
    expect(releaseState(opens, new Date(opens.getTime() - 49 * h))).toBe('upcoming')
    expect(releaseState(opens, new Date(opens.getTime() - 2 * h))).toBe('soon')
    expect(releaseState(opens, new Date(opens.getTime() + 2 * h))).toBe('opened')
    expect(releaseState(opens, new Date(opens.getTime() + 25 * h))).toBe('past')
    expect(formatReviewedOn('2026-12-25')).toBe('25 Dec 2026')
  })
})
