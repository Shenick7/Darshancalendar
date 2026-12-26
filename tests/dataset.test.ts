import { describe, expect, it } from 'vitest'
import { TEMPLES } from '../src/data/temples'

describe('temple dataset integrity', () => {
  it('contains 20 temples with Tirumala as the flagship', () => {
    expect(TEMPLES).toHaveLength(20)
    expect(TEMPLES.filter((temple) => temple.flagship)).toHaveLength(1)
    expect(TEMPLES[0].id).toBe('tirumala')
  })

  it('links every dated quota to the notice or report its date rests on', () => {
    const dated = TEMPLES.flatMap((temple) => temple.quotas.filter((rule) => rule.status === 'expected'))
    expect(dated.length).toBeGreaterThan(0)
    for (const rule of dated) {
      expect(rule.sourceUrl, rule.id).toMatch(/^https:\/\/[^\s]+$/)
      expect(rule.source, rule.id).toBeTruthy()
    }
  })

  it('gives every temple an https official URL, dress code and checklist', () => {
    const ids = new Set<string>()
    for (const temple of TEMPLES) {
      expect(ids.has(temple.id)).toBe(false)
      ids.add(temple.id)
      expect(temple.officialUrl.startsWith('https://')).toBe(true)
      expect(temple.officialUrl).toContain(temple.officialDomain.replace(/^www\./, ''))
      expect(temple.dressCode.trim().length).toBeGreaterThan(20)
      expect(temple.idProof.trim().length).toBeGreaterThan(10)
      expect(temple.lockerRules.trim().length).toBeGreaterThan(10)
      expect(temple.darshanTimings.trim().length).toBeGreaterThan(10)
      expect(temple.nearestRail.trim().length).toBeGreaterThan(5)
      expect(temple.nearestAirport.trim().length).toBeGreaterThan(5)
      expect(temple.checklist.length).toBeGreaterThan(1)
      expect(temple.quotas.length).toBeGreaterThan(0)
    }
  })
})
