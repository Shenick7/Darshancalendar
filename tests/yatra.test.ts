import { describe, expect, it } from 'vitest'
import { SITE_HOST } from '../src/lib/site'
import { TEMPLES } from '../src/data/temples'
import type { Temple } from '../src/types'
import { loadLocale, makeTranslator } from '../src/i18n'
import { istWallTimeToUtc } from '../src/lib/ist'
import {
  YATRA_H,
  YATRA_W,
  bookingsForVisit,
  buildYatraCardModel,
  drawYatraCard,
  istDateInput,
  parseVisitDate,
  pilgrimCount,
} from '../src/lib/yatraCard'

const base = TEMPLES.find((temple) => temple.id === 'tirumala')!

/** A fixed set of rules, so these tests do not move when the temple data is refreshed. */
const fixture: Temple = {
  ...base,
  quotas: [
    {
      id: 'fx-monthly',
      title: 'Monthly darshan',
      detail: '',
      status: 'expected',
      sourceKind: 'past-official-notices',
      cadence: { kind: 'monthly', day: 24, hour: 10, minute: 0, monthsAhead: 3 },
    },
    {
      id: 'fx-ahead',
      title: 'Ninety days ahead',
      detail: '',
      status: 'expected',
      sourceKind: 'official-notice',
      cadence: { kind: 'daysAhead', days: 90, hour: 7, minute: 0 },
    },
    {
      id: 'fx-daily',
      title: 'Same-day tokens',
      detail: '',
      status: 'expected',
      sourceKind: 'news-report',
      cadence: { kind: 'daily', hour: 6, minute: 0, forLabel: 'same day' },
    },
    {
      id: 'fx-fixed',
      title: 'Festival window',
      detail: '',
      status: 'expected',
      sourceKind: 'news-report',
      cadence: { kind: 'fixed', year: 2027, month: 1, day: 5, hour: 10, minute: 0, forLabel: 'festival' },
    },
    { id: 'fx-check', title: 'No date', detail: '', status: 'check', cadence: { kind: 'daily', hour: 0, minute: 0, forLabel: '' } },
  ],
}

const now = new Date('2026-12-27T05:00:00Z')

describe('yatra card: when booking opens for the chosen day', () => {
  it('reads only real calendar dates', () => {
    expect(parseVisitDate('2027-04-10')).toEqual({ year: 2027, month: 4, day: 10 })
    expect(parseVisitDate('2027-02-30')).toBeUndefined()
    expect(parseVisitDate('10/04/2027')).toBeUndefined()
    expect(istDateInput(now)).toBe('2026-12-27')
    expect(istDateInput(new Date('2026-12-27T19:00:00Z'))).toBe('2026-12-28')
  })

  it('works back from the visit day, in IST, and skips undated and festival-only rules', () => {
    const rows = bookingsForVisit(fixture, '2027-04-10', now)
    expect(rows.map((row) => row.ruleId)).toEqual(['fx-ahead', 'fx-monthly', 'fx-daily'])
    const monthly = rows.find((row) => row.ruleId === 'fx-monthly')!
    expect(monthly.opensAt?.toISOString()).toBe(istWallTimeToUtc(2027, 1, 24, 10, 0).toISOString())
    expect(monthly.opened).toBe(false)
    const ahead = rows.find((row) => row.ruleId === 'fx-ahead')!
    // 10 April 2027 minus 90 days is 10 January 2027.
    expect(ahead.opensAt?.toISOString()).toBe(istWallTimeToUtc(2027, 1, 10, 7, 0).toISOString())
    const daily = rows.find((row) => row.ruleId === 'fx-daily')!
    expect(daily.opensAt).toBeUndefined()
    expect(daily.dailyAt).toMatch(/6:00/)
  })

  it('says when the opening for that day has already passed', () => {
    const rows = bookingsForVisit(fixture, '2027-01-15', now)
    expect(rows.find((row) => row.ruleId === 'fx-monthly')!.opened).toBe(true)
  })

  it('every real temple gives a card, and every date on it carries its trust label', () => {
    const t = makeTranslator('en')
    for (const temple of TEMPLES) {
      const model = buildYatraCardModel({ temple, visitDate: '2027-04-10', group: { adults: 2, seniors: 1, children: 1 }, locale: 'en', t, now })
      if (temple.domainUnconfirmed) {
        expect(model.unofficial).not.toContain(temple.officialDomain)
        expect(model.unofficial).toContain('NOT CONFIRMED')
      } else {
        expect(model.unofficial).toContain(temple.officialDomain)
        expect(model.unofficial.startsWith('Unofficial')).toBe(true)
      }
      expect(model.credit).toBe('A Shenick Jain Product')
      expect(model.bookings.length > 0 || Boolean(model.bookEmpty), temple.id).toBe(true)
      for (const row of model.bookings) expect(row.what, temple.id).toMatch(/Expected|Confirmed|Reported/)
    }
  })
})

describe('yatra card: what it says', () => {
  const t = makeTranslator('en')

  it('names the day, the group and the ID needed for everyone', () => {
    const model = buildYatraCardModel({ temple: fixture, visitDate: '2027-04-10', group: { adults: 2, seniors: 1, children: 0 }, locale: 'en', t, now })
    expect(model.date).toBe('Saturday, 10 April 2027')
    expect(model.group).toBe('Adults: 2 · Seniors: 1')
    expect(model.carry).toContain('(3)')
    expect(pilgrimCount({ adults: 2, seniors: 1, children: 0 })).toBe(3)
    expect(model.fileName).toBe('darshanslot-yatra-tirumala-2027-04-10.png')
  })

  it('puts the booking the family picked first', () => {
    const model = buildYatraCardModel({ temple: fixture, visitDate: '2027-04-10', group: { adults: 1, seniors: 0, children: 0 }, locale: 'en', t, now, focusRuleId: 'fx-daily' })
    expect(model.bookings[0].what).toContain('Same-day tokens')
    expect(model.bookings).toHaveLength(3)
  })

  it('uses the language the pilgrim picked', async () => {
    await loadLocale('ta')
    const ta = makeTranslator('ta')
    const model = buildYatraCardModel({ temple: fixture, visitDate: '2027-04-10', group: { adults: 1, seniors: 0, children: 0 }, locale: 'ta', t: ta, now })
    expect(model.kicker).toMatch(/[\u0B80-\u0BFF]/)
    expect(model.unofficial).toMatch(/[\u0B80-\u0BFF]/)
  })

  it('draws the day, the honest line and the credit, inside a portrait card', () => {
    const model = buildYatraCardModel({ temple: fixture, visitDate: '2027-04-10', group: { adults: 2, seniors: 0, children: 0 }, locale: 'en', t, now })
    const texts: string[] = []
    const noop = () => undefined
    const ctx = new Proxy(
      {
        fillText: (value: string) => texts.push(value),
        measureText: (value: string) => ({ width: value.length * 15 }),
        createLinearGradient: () => ({ addColorStop: noop }),
      } as Record<string, unknown>,
      { get: (target, key: string) => (key in target ? target[key] : noop), set: () => true },
    ) as unknown as CanvasRenderingContext2D
    drawYatraCard(ctx, model)
    expect(YATRA_H).toBeGreaterThan(YATRA_W)
    expect(texts).toContain('Saturday, 10 April 2027')
    expect(texts).toContain('A Shenick Jain Product')
    expect(texts.some((line) => line.startsWith('Unofficial planning aid'))).toBe(true)
    expect(texts.some((line) => line.includes(SITE_HOST))).toBe(true)
  })
})
