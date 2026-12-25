import { describe, expect, it } from 'vitest'
import { getTemple } from '../src/data/temples'
import { buildQuotaIcs, googleCalendarUrl } from '../src/lib/ics'
import { istWallTimeToUtc } from '../src/lib/ist'
import { parseVisitKey, planForVisit, planUrl, plannableRules, readSavedPlan, visitMonthOptions } from '../src/lib/plan'

const tirumala = getTemple('tirumala')!

describe('My Tirumala plan', () => {
  it('offers only dated monthly TTD quotas, never "check" rules', () => {
    const ids = plannableRules(tirumala).map((rule) => rule.id)
    expect(ids).toContain('ttd-sed')
    expect(ids).toContain('ttd-arjitha')
    expect(ids).not.toContain('ttd-general-seva')
  })

  it('puts an April 2027 visit on the 19 Jan 2027 10:00 AM IST Arjitha e-dip', () => {
    const now = istWallTimeToUtc(2026, 12, 25, 22, 0)
    const plan = planForVisit(tirumala, 'ttd-arjitha', 2027, 4, now)!
    expect(plan.status).toBe('upcoming')
    expect(plan.releaseAt.toISOString()).toBe('2027-01-19T04:30:00.000Z')
    expect(plan.quota.forLabel).toBe('April 2027')
    expect(plan.quota.source).toBeTruthy()
  })

  it('crosses the year boundary going back three months', () => {
    const now = istWallTimeToUtc(2026, 12, 25, 22, 0)
    const plan = planForVisit(tirumala, 'ttd-sed', 2027, 2, now)!
    expect(plan.releaseAt.toISOString()).toBe(istWallTimeToUtc(2026, 11, 24, 10, 0).toISOString())
    expect(plan.status).toBe('released')
  })

  it('flips to released at the IST minute of opening', () => {
    const before = planForVisit(tirumala, 'ttd-sed', 2027, 4, istWallTimeToUtc(2027, 1, 24, 9, 59))!
    const at = planForVisit(tirumala, 'ttd-sed', 2027, 4, istWallTimeToUtc(2027, 1, 24, 10, 0))!
    expect(before.status).toBe('upcoming')
    expect(before.msUntil).toBe(60_000)
    expect(at.status).toBe('released')
  })

  it('returns null for an unknown or undated quota', () => {
    expect(planForVisit(tirumala, 'nope', 2027, 4)).toBeNull()
    expect(planForVisit(tirumala, 'ttd-general-seva', 2027, 4)).toBeNull()
  })

  it('lists visit months from the current IST month, rolling over the year', () => {
    // 31 Dec 2026, 11:30 PM UTC is already 1 Jan 2027 in IST.
    const months = visitMonthOptions(new Date('2026-12-31T23:30:00Z'), 3)
    expect(months.map((month) => month.key)).toEqual(['2027-01', '2027-02', '2027-03'])
    expect(months[0].label).toBe('January 2027')
  })

  it('makes reminders at the plan’s exact UTC time', () => {
    const plan = planForVisit(tirumala, 'ttd-rooms', 2027, 4, istWallTimeToUtc(2026, 12, 25, 22, 0))!
    expect(googleCalendarUrl(plan.quota)).toContain('dates=20270124T093000Z%2F20270124T100000Z')
    expect(new URL(googleCalendarUrl(plan.quota)).searchParams.get('details')).toContain('Darshan Slot reminder.')
    expect(buildQuotaIcs(plan.quota)).toContain('DTSTART:20270124T093000Z')
    expect(buildQuotaIcs(plan.quota)).toContain('PRODID:-//Darshan Slot//Quota Reminder//EN')
  })

  it('reads a saved plan only when the quota and month are valid and not in the past', () => {
    expect(readSavedPlan(tirumala, { ruleId: 'ttd-sed', visit: '2027-04' })).toEqual({ ruleId: 'ttd-sed', visit: '2027-04' })
    expect(readSavedPlan(tirumala, { ruleId: 'ttd-sed', visit: '2027-13' })).toBeNull()
    expect(readSavedPlan(tirumala, { ruleId: 'evil', visit: '2027-04' })).toBeNull()
    expect(readSavedPlan(tirumala, { ruleId: 'ttd-sed', visit: '2026-11' }, '2026-12')).toBeNull()
    expect(readSavedPlan(tirumala, null)).toBeNull()
    expect(parseVisitKey('2027-4')).toBeNull()
  })

  it('builds a shareable plan link', () => {
    expect(planUrl('https://darshanslot.vercel.app', { ruleId: 'ttd-sed', visit: '2027-04' })).toBe(
      'https://darshanslot.vercel.app/?plan=ttd-sed&visit=2027-04#plan',
    )
  })
})
