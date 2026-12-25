import { describe, expect, it } from 'vitest'
import { getTemple } from '../src/data/temples'
import { bestDaysThisMonth, crowdForDay, upcomingBestDays } from '../src/lib/crowd'

describe('best-day planner', () => {
  it('omits days that have already passed in the current month', () => {
    const temple = getTemple('tirumala')!
    const days = bestDaysThisMonth(temple, 2027, 1, '2027-01-10')
    expect(days.length).toBeGreaterThan(0)
    expect(days.every((day) => day.date >= '2027-01-10')).toBe(true)
    expect(days.some((day) => day.date < '2027-01-10')).toBe(false)
  })

  it('rolls over to next month when no calmer days are left', () => {
    const temple = getTemple('tirumala')!
    const result = upcomingBestDays(temple, 2026, 12, '2026-12-25')
    expect(result.rolledOver).toBe(true)
    expect(result.year).toBe(2027)
    expect(result.month).toBe(1)
    expect(result.days.length).toBeGreaterThan(0)
  })

  it('labels the Tirumala window as Vaikunta Dwara Darshanam, 20 to 29 December', () => {
    const temple = getTemple('tirumala')!
    expect(crowdForDay(temple, 2026, 12, 25).reasons).toContain('Vaikunta Dwara Darshanam (20–29 Dec)')
    expect(crowdForDay(temple, 2026, 12, 19).reasons.join(' ')).not.toContain('Dwara Darshanam')
  })
})
