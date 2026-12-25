import { describe, expect, it } from 'vitest'
import { getTemple } from '../src/data/temples'
import { bestDaysThisMonth } from '../src/lib/crowd'

describe('best-day planner', () => {
  it('omits days that have already passed in the current month', () => {
    const temple = getTemple('tirumala')!
    const days = bestDaysThisMonth(temple, 2027, 1, '2027-01-10')
    expect(days.length).toBeGreaterThan(0)
    expect(days.every((day) => day.date >= '2027-01-10')).toBe(true)
    expect(days.some((day) => day.date < '2027-01-10')).toBe(false)
  })
})
