import { describe, expect, it } from 'vitest'
import { CIRCUITS } from '../src/data/circuits'
import { TEMPLES } from '../src/data/temples'
import { addDaysIso, bookFirst, circuitStops } from '../src/lib/circuits'
import { MAX_STOPS, defaultInput } from '../src/lib/pilgrimage'

const ids = new Set(TEMPLES.map((t) => t.id))

describe('temple circuits', () => {
  it('only use temples on the site, within the planner limit, without repeats', () => {
    expect(CIRCUITS.length).toBeGreaterThanOrEqual(5)
    for (const c of CIRCUITS) {
      expect(c.templeIds.length).toBeGreaterThanOrEqual(2)
      expect(c.templeIds.length).toBeLessThanOrEqual(MAX_STOPS)
      expect(new Set(c.templeIds).size).toBe(c.templeIds.length)
      for (const id of c.templeIds) expect(ids.has(id), id).toBe(true)
    }
    expect(new Set(CIRCUITS.map((c) => c.id)).size).toBe(CIRCUITS.length)
  })

  it('adds days across month and year ends', () => {
    expect(addDaysIso('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDaysIso('2027-02-28', 1)).toBe('2027-03-01')
  })

  it('gives one stop per temple, one day apart, in order', () => {
    const stops = circuitStops({ id: 'x', templeIds: ['mahakal', 'omkareshwar'] }, '2027-03-10')
    expect(stops).toEqual([
      { templeId: 'mahakal', date: '2027-03-10' },
      { templeId: 'omkareshwar', date: '2027-03-11' },
    ])
  })

  it('picks the soonest dated booking that has not opened, and never guesses one', () => {
    const now = new Date('2026-12-27T00:00:00+05:30')
    const tirumala = CIRCUITS.find((c) => c.templeIds.includes('tirumala'))!
    const input = { ...defaultInput(), stops: circuitStops(tirumala, '2027-05-10') }
    const first = bookFirst(input, TEMPLES, now)
    expect(first).not.toBeNull()
    expect(first!.opensAt.getTime()).toBeGreaterThan(now.getTime())
    expect(first!.templeId).toBe('tirumala')
    // A one-off release for another month (such as February's General Srivari Seva) must not lead a May trip.
    expect(first!.ruleId).not.toBe('ttd-general-seva')
    const may = new Date('2027-05-10T00:00:00+05:30')
    expect(first!.opensAt.getTime()).toBeLessThan(may.getTime())
    const none = bookFirst({ ...defaultInput(), stops: [] }, TEMPLES, now)
    expect(none).toBeNull()
  })
})
