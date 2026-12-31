import { describe, expect, it } from 'vitest'
import { TEMPLES } from '../src/data/temples'
import { en } from '../src/i18n/en'
import { istWallTimeToUtc } from '../src/lib/ist'
import { confirmedByDate, OPENING_WINDOW_DAYS, openingWindow, windowEnd, windowGrid } from '../src/lib/openings'
import type { Temple } from '../src/types'
import { reportedTemple } from './fixtures/reported'

const tirumala = TEMPLES.find((temple) => temple.id === 'tirumala')!

/** Tirumala with one rule switched to a date the trust has published. */
function withConfirmed(year: number, month: number, day: number, hour = 10, minute = 0): Temple {
  return {
    ...tirumala,
    quotas: tirumala.quotas.map((rule) =>
      rule.id === 'ttd-arjitha'
        ? {
            ...rule,
            sourceKind: 'official-notice' as const,
            source: 'TTD press release',
            sourceUrl: 'https://www.tirumala.org/',
            cadence: { kind: 'fixed' as const, year, month, day, hour, minute, forLabel: 'April 2027' },
          }
        : rule,
    ),
  }
}

describe('one opening calendar (next 30 days)', () => {
  const now = istWallTimeToUtc(2026, 12, 31, 14, 40)

  it('covers today plus the next 29 days in IST', () => {
    const win = openingWindow(TEMPLES, now)
    expect(win.days).toHaveLength(OPENING_WINDOW_DAYS)
    expect(win.days[0]).toBe('2026-12-31')
    expect(windowEnd(win)).toBe('2027-01-29')
  })

  it('places nothing on a day when no temple has published a date', () => {
    const win = openingWindow(TEMPLES, now)
    expect(win.confirmed).toEqual([])
    expect(confirmedByDate(win.confirmed).size).toBe(0)
  })

  it('lists TTD’s projected releases as not announced, once each, with no date of their own', () => {
    const win = openingWindow(TEMPLES, now)
    const ids = win.notAnnounced.map((item) => item.ruleId)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids).toEqual(expect.arrayContaining(['ttd-arjitha', 'ttd-virtual', 'ttd-srivani', 'ttd-rooms']))
    for (const item of win.notAnnounced) {
      expect(item).not.toHaveProperty('opensAt')
      expect(item).not.toHaveProperty('istDate')
    }
    expect(win.notAnnounced.find((item) => item.ruleId === 'ttd-arjitha')?.pattern).toEqual({ day: 19, hour: 10, minute: 0 })
  })

  it('never places a press report or a projection on a day', () => {
    const win = openingWindow([reportedTemple, ...TEMPLES], istWallTimeToUtc(2026, 12, 1, 9, 0))
    expect(win.confirmed.every((event) => event.trust.kind === 'confirmed')).toBe(true)
    expect(win.confirmed.some((event) => event.sourceKind !== 'official-notice')).toBe(false)
  })

  it('places a date the trust has published, with its IST time, and drops it from not announced', () => {
    const win = openingWindow([withConfirmed(2027, 1, 19, 10, 0)], now)
    expect(win.confirmed).toHaveLength(1)
    expect(win.confirmed[0].istDate).toBe('2027-01-19')
    expect(win.confirmed[0].opensAt.toISOString()).toBe('2027-01-19T04:30:00.000Z')
    expect(confirmedByDate(win.confirmed).get('2027-01-19')).toBe(1)
    expect(win.notAnnounced.some((item) => item.ruleId === 'ttd-arjitha')).toBe(false)
  })

  it('leaves out a confirmed date past the window, and keeps one that opened in the last 24 hours', () => {
    expect(openingWindow([withConfirmed(2027, 2, 5)], now).confirmed).toHaveLength(0)
    const opened = openingWindow([withConfirmed(2026, 12, 31, 10, 0)], now).confirmed
    expect(opened).toHaveLength(1)
    expect(opened[0].state).toBe('opened')
    const old = openingWindow([withConfirmed(2026, 12, 29, 10, 0)], now).confirmed
    expect(old).toHaveLength(0)
  })

  it('lists every rolling or undated booking under no fixed date', () => {
    const win = openingWindow(TEMPLES, now)
    const checks = TEMPLES.flatMap((temple) => temple.quotas.filter((rule) => rule.status === 'check').map((rule) => rule.id))
    expect(win.noFixedDate.map((item) => item.ruleId).sort()).toEqual(checks.sort())
  })

  it('builds Sunday-first weeks that only mark window days', () => {
    const win = openingWindow(TEMPLES, now)
    const weeks = windowGrid(win.days)
    expect(weeks.every((week) => week.length === 7)).toBe(true)
    // 31 Dec 2026 is a Thursday: four padding days before it.
    expect(weeks[0].slice(0, 4).every((cell) => !cell.inWindow)).toBe(true)
    expect(weeks[0][4]).toMatchObject({ date: '2026-12-31', inWindow: true })
    expect(weeks.flat().filter((cell) => cell.inWindow)).toHaveLength(OPENING_WINDOW_DAYS)
  })

  it('says plainly that nothing is estimated', () => {
    expect(en.ocIntro).toMatch(/never estimate/)
    expect(en.ocFootnote).toMatch(/Only dates a temple has published/)
  })
})
