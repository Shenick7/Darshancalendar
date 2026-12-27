import { describe, expect, it } from 'vitest'
import { TEMPLES, getTemple } from '../src/data/temples'
import { istWallTimeToUtc } from '../src/lib/ist'
import { nextOpening, portalChecks, upcomingForTemple, upcomingQuotas } from '../src/lib/quota'

describe('next quota IST countdown', () => {
  it('points TTD Special Entry Darshan to the next 24th 10:00 AM IST', () => {
    const temple = getTemple('tirumala')
    const rule = temple?.quotas.find((item) => item.id === 'ttd-sed')
    expect(rule).toBeTruthy()
    const now = istWallTimeToUtc(2026, 12, 25, 20, 0)
    const next = nextOpening(rule!, now)
    expect(next.opensAt.toISOString()).toBe(istWallTimeToUtc(2027, 1, 24, 10, 0).toISOString())
    expect(next.forLabel).toBe('April 2027')
    expect(next.opensAt.getTime() - now.getTime()).toBeGreaterThan(0)
  })

  it('keeps a same-day quota if the IST opening is still ahead', () => {
    const temple = getTemple('tirumala')
    const rule = temple?.quotas.find((item) => item.id === 'ttd-sed')
    const now = istWallTimeToUtc(2027, 1, 24, 9, 30)
    const next = nextOpening(rule!, now)
    expect(next.opensAt.toISOString()).toBe(istWallTimeToUtc(2027, 1, 24, 10, 0).toISOString())
  })

  it('rolls Mahakal Tatkal to the next 8:00 AM IST', () => {
    const temple = getTemple('mahakal')
    const rule = temple?.quotas.find((item) => item.id === 'mahakal-tatkal')
    const now = istWallTimeToUtc(2026, 12, 25, 21, 0)
    const next = nextOpening(rule!, now)
    expect(next.opensAt.toISOString()).toBe(istWallTimeToUtc(2026, 12, 26, 8, 0).toISOString())
  })

  it('returns upcoming quotas sorted by opening time', () => {
    const now = istWallTimeToUtc(2026, 12, 25, 20, 0)
    const items = upcomingQuotas(TEMPLES, now, 8)
    expect(items.length).toBeGreaterThan(3)
    for (let index = 1; index < items.length; index += 1) {
      expect(items[index].opensAt.getTime()).toBeGreaterThanOrEqual(items[index - 1].opensAt.getTime())
    }
    expect(upcomingForTemple(getTemple('tirumala')!, now).some((item) => item.ruleId === 'ttd-sed')).toBe(true)
  })

  it('labels daily rules as checks and monthly rules as expected quotas', () => {
    const now = istWallTimeToUtc(2026, 12, 25, 20, 0)
    const items = upcomingQuotas(TEMPLES, now, 60)
    expect(items.filter((i) => i.kind === 'daily-check').length).toBe(0)
    expect(TEMPLES.some((t) => portalChecks(t).length > 0)).toBe(true)
    expect(items.find((i) => i.ruleId === 'ttd-sed')?.kind).toBe('expected-quota')
    // TTD's portal named 28 Dec 2026, 11 AM for the February 2027 Srivari Seva quota.
    expect(items.find((i) => i.ruleId === 'ttd-general-seva')?.sourceKind).toBe('official-notice')
    expect(upcomingForTemple(getTemple('tirumala')!, now).some((i) => i.ruleId === 'ttd-virtual')).toBe(true)
  })
})
