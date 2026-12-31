import { describe, expect, it } from 'vitest'
import { TEMPLES, getTemple } from '../src/data/temples'
import { istWallTimeToUtc } from '../src/lib/ist'
import { portalChecks, upcomingQuotas } from '../src/lib/quota'
import { reportedTemple } from './fixtures/reported'

describe('quota status: no countdown without a date we can stand behind', () => {
  it('gives every rule a status, and every expected rule a source', () => {
    for (const temple of TEMPLES) {
      for (const rule of temple.quotas) {
        expect(['expected', 'check']).toContain(rule.status)
        if (rule.status === 'expected') expect(rule.source?.length ?? 0).toBeGreaterThan(10)
      }
    }
  })

  it('keeps daily "check the website" notes out of the countdown list', () => {
    const now = istWallTimeToUtc(2026, 12, 25, 21, 0)
    const items = upcomingQuotas(TEMPLES, now, 50)
    const checkIds = new Set(TEMPLES.flatMap((temple) => portalChecks(temple).map((rule) => rule.id)))
    expect(items.length).toBeGreaterThan(0)
    expect(items.some((item) => checkIds.has(item.ruleId))).toBe(false)
    for (const id of ['rameswaram-seva', 'meenakshi-special', 'dwarka-seva', 'siddhivinayak-notice', 'khatu-ekadashi', 'kashi-sugam']) {
      expect(items.some((item) => item.ruleId === id)).toBe(false)
    }
  })

  it('shows a reported Sabarimala release at 10:00 AM IST, not 10:00 PM, and dates no live Sabarimala rule', () => {
    const now = istWallTimeToUtc(2026, 12, 25, 21, 0)
    expect(upcomingQuotas([getTemple('sabarimala')!], now, 10)).toHaveLength(0)
    const sabarimala = upcomingQuotas([reportedTemple], now, 10)
    expect(sabarimala.map((item) => item.opensAt.toISOString())).toEqual([
      istWallTimeToUtc(2026, 12, 26, 10, 0).toISOString(),
    ])
    const after = upcomingQuotas([reportedTemple], istWallTimeToUtc(2026, 12, 26, 10, 1), 10)
    expect(after).toHaveLength(0)
    // No official page gives the second release, so it stays a "check the portal" note with no date.
    const second = getTemple('sabarimala')!.quotas.find((rule) => rule.id === 'sabarimala-makara-2')!
    expect(second.status).toBe('check')
    expect(second.detail).not.toMatch(/\d+ Jan/)
    const rules = getTemple('sabarimala')!.quotas
    expect(rules.some((rule) => rule.cadence.kind === 'daily' && rule.cadence.hour === 22)).toBe(false)
  })

  it('lists the TTD virtual seva quota and dates Srivari Seva only from TTD’s own notice', () => {
    const ttd = getTemple('tirumala')!
    expect(ttd.quotas.find((rule) => rule.id === 'ttd-virtual')?.status).toBe('expected')
    const seva = ttd.quotas.find((rule) => rule.id === 'ttd-general-seva')!
    expect(seva.status).toBe('expected')
    expect(seva.sourceKind).toBe('official-notice')
    expect(seva.cadence.kind).toBe('fixed')
  })

  it('leaves unconfirmed Ayodhya, Mahakal and Vaishno Devi times undated', () => {
    for (const id of ['ayodhya-passes', 'mahakal-regular', 'mahakal-tatkal', 'vaishno-heli', 'chardham-register']) {
      const rule = TEMPLES.flatMap((temple) => temple.quotas).find((item) => item.id === id)
      expect(rule?.status).toBe('check')
    }
  })
})
