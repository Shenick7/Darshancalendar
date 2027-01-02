import { describe, expect, it } from 'vitest'
import { istWallTimeToUtc } from '../src/lib/ist'
import { buildTtdReleaseIcs } from '../src/lib/ttdAlertIcs'
import { ttdReleaseAlerts } from '../src/lib/ttdAlerts'
import { leadMinutesForSubscription } from '../src/lib/push'
// @ts-expect-error plain JS Cloudflare worker without type declarations
import { dueQuotaAlerts, sanitizeLeadMinutes } from '../worker/darshancalendar-push.js'

describe('TTD release-day alerts', () => {
  const now = istWallTimeToUtc(2027, 1, 2, 13, 0)

  it('labels the January cadence as expected and does not invent a date for a passed one-off', () => {
    const alerts = ttdReleaseAlerts(now)
    const sed = alerts.find((alert) => alert.ruleId === 'ttd-sed')
    const seva = alerts.find((alert) => alert.ruleId === 'ttd-general-seva')
    const anga = alerts.find((alert) => alert.ruleId === 'ttd-anga')
    expect(sed?.status).toBe('expected')
    expect(sed?.opensAt?.toISOString()).toBe(istWallTimeToUtc(2027, 1, 24, 10, 0).toISOString())
    expect(sed?.forLabel).toBe('April 2027')
    expect(anga?.status).toBe('expected')
    expect(seva?.status).toBe('unannounced')
    expect(seva?.opensAt).toBeNull()
    expect(alerts.every((alert) => alert.officialUrl === 'https://ttdevasthanams.ap.gov.in')).toBe(true)
  })

  it('writes an iPhone calendar alarm 1 hour before release with the official booking link', () => {
    const sed = ttdReleaseAlerts(now).find((alert) => alert.ruleId === 'ttd-sed')!
    const ics = buildTtdReleaseIcs([sed], now)
    expect(ics).toContain('TRIGGER:-PT1H')
    expect(ics).toContain('https://ttdevasthanams.ap.gov.in')
    expect(ics.replace(/\r\n /g, '')).toContain('Expected\\, not confirmed')
    expect(ics).not.toContain('TRIGGER:-PT15M')
    expect(ics.replace(/\r\n /g, '')).toContain('Book only on the official portal')
  })

  it('adds a 1-hour push window without dropping the existing 24h and 15m windows', () => {
    expect(sanitizeLeadMinutes([60])).toEqual([60])
    expect(sanitizeLeadMinutes([1440, 60, 15])).toEqual([1440, 60, 15])
    expect(leadMinutesForSubscription(true)).toEqual([1440, 60, 15])
    expect(leadMinutesForSubscription(false)).toEqual([1440, 15])

    const at1h = new Date('2027-01-24T03:30:00Z') // 09:00 IST, 1h before 10:00 IST SED
    const alerts = dueQuotaAlerts(at1h)
    expect(alerts.some((alert: { rule: { id: string }; window: string }) => alert.rule.id === 'ttd-sed' && alert.window === '1h')).toBe(true)
  })
})
