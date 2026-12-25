import { describe, expect, it } from 'vitest'
import { getTemple } from '../src/data/temples'
import { istWallTimeToUtc } from '../src/lib/ist'
import { defaultTripMonthKey, planTirumalaTripMonth, tripMonthOptions } from '../src/lib/tripPlanner'

describe('My Trip Month reverse planner', () => {
  const tirumala = getTemple('tirumala')!

  it('maps a May 2027 visit to the 19–24 February 2027 IST booking window', () => {
    const now = istWallTimeToUtc(2026, 12, 25, 22, 0)
    const plan = planTirumalaTripMonth(tirumala, 2027, 5, now)
    expect(plan.visitLabel).toBe('May 2027')
    expect(plan.bookingWindowLabel).toBe('19–24 February 2027')
    expect(plan.quotas).toHaveLength(8)
    expect(plan.quotas[0].ruleId).toBe('ttd-arjitha')
    expect(plan.quotas[0].opensAt.toISOString()).toBe(istWallTimeToUtc(2027, 2, 19, 10, 0).toISOString())
    const sed = plan.quotas.find((q) => q.ruleId === 'ttd-sed')!
    expect(sed.opensAt.toISOString()).toBe(istWallTimeToUtc(2027, 2, 24, 10, 0).toISOString())
    expect(sed.forLabel).toBe('May 2027')
    expect(sed.passed).toBe(false)
    expect(plan.calmDays.length).toBeGreaterThan(0)
  })

  it('marks past booking windows as passed when target visit month is too close', () => {
    const now = istWallTimeToUtc(2026, 12, 25, 22, 0)
    const plan = planTirumalaTripMonth(tirumala, 2027, 2, now)
    expect(plan.bookingWindowLabel).toBe('19–24 November 2026')
    expect(plan.quotas.every((q) => q.passed)).toBe(true)
  })

  it('computes defaultTripMonthKey cleanly across year rollover', () => {
    // 25 Dec 2026 (after 24th) -> next release Jan 2027 -> default visit April 2027
    expect(defaultTripMonthKey(istWallTimeToUtc(2026, 12, 25, 22, 0))).toBe('2027-04')
    // 10 Dec 2026 (before 24th) -> release Dec 2026 -> default visit March 2027
    expect(defaultTripMonthKey(istWallTimeToUtc(2026, 12, 10, 10, 0))).toBe('2027-03')
    expect(tripMonthOptions(istWallTimeToUtc(2026, 12, 25, 22, 0), 12)).toHaveLength(12)
  })
})
