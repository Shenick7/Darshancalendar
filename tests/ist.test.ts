import { describe, expect, it } from 'vitest'
import { addIstMonths, clampDay, daysInMonth, formatCountdown, getIstParts, istWallTimeToUtc } from '../src/lib/ist'
import { nextOpening } from '../src/lib/quota'
import type { QuotaRule } from '../src/types'

describe('IST conversion', () => {
  it('10:00 AM IST is 04:30 UTC', () => {
    expect(istWallTimeToUtc(2027, 1, 19, 10, 0).toISOString()).toBe('2027-01-19T04:30:00.000Z')
  })

  it('midnight IST is 18:30 UTC the previous day', () => {
    expect(istWallTimeToUtc(2027, 1, 1, 0, 0).toISOString()).toBe('2026-12-31T18:30:00.000Z')
    const parts = getIstParts(new Date('2026-12-31T18:30:00Z'))
    expect([parts.year, parts.month, parts.day, parts.hour]).toEqual([2027, 1, 1, 0])
  })
})

describe('month boundaries and leap years', () => {
  it('daysInMonth handles leap February', () => {
    expect(daysInMonth(2028, 2)).toBe(29)
    expect(daysInMonth(2027, 2)).toBe(28)
    expect(daysInMonth(2100, 2)).toBe(28) // century non-leap
    expect(daysInMonth(2000, 2)).toBe(29) // 400-year leap
  })

  it('clampDay never rolls into the next month', () => {
    expect(clampDay(2028, 2, 31)).toBe(29)
    expect(clampDay(2027, 2, 31)).toBe(28)
    expect(clampDay(2027, 4, 31)).toBe(30)
  })

  it('addIstMonths crosses year boundaries both ways', () => {
    expect(addIstMonths(2026, 12, 1)).toEqual({ year: 2027, month: 1 })
    expect(addIstMonths(2026, 12, 3)).toEqual({ year: 2027, month: 3 })
    expect(addIstMonths(2027, 1, -1)).toEqual({ year: 2026, month: 12 })
  })

  it('monthly quota on day 31 clamps to 29 Feb in a leap year', () => {
    const rule: QuotaRule = {
      id: 'x', title: 'x', detail: 'x', status: 'expected',
      cadence: { kind: 'monthly', day: 31, hour: 10, minute: 0, monthsAhead: 1 },
    }
    const next = nextOpening(rule, istWallTimeToUtc(2028, 2, 1, 9, 0))
    expect(getIstParts(next.opensAt)).toMatchObject({ year: 2028, month: 2, day: 29, hour: 10 })
    expect(next.forLabel).toBe('March 2028')
  })

  it('monthly quota rolls Dec -> Jan and labels the target month', () => {
    const rule: QuotaRule = {
      id: 'x', title: 'x', detail: 'x', status: 'expected',
      cadence: { kind: 'monthly', day: 19, hour: 10, minute: 0, monthsAhead: 3 },
    }
    const next = nextOpening(rule, istWallTimeToUtc(2026, 12, 26, 9, 0))
    expect(getIstParts(next.opensAt)).toMatchObject({ year: 2027, month: 1, day: 19, hour: 10 })
    expect(next.forLabel).toBe('April 2027')
  })
})

describe('countdown formatting', () => {
  it('handles past, seconds, minutes, hours and days', () => {
    expect(formatCountdown(0)).toBe('opening now')
    expect(formatCountdown(-1000)).toBe('opening now')
    expect(formatCountdown(30_000)).toBe('in 30 sec')
    expect(formatCountdown(5 * 60_000)).toBe('in 5 min')
    expect(formatCountdown(90 * 60_000)).toBe('in 1 hr 30 min')
    expect(formatCountdown(49 * 60 * 60_000)).toBe('in 2 days 1 hr')
  })
})
