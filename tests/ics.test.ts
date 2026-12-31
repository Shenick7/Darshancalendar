import { describe, expect, it } from 'vitest'
import { getTemple } from '../src/data/temples'
import {
  buildQuotaBundleIcs,
  buildQuotaIcs,
  bundleIcsFileName,
  foldLine,
  googleCalendarUrl,
  icsFileName,
  toIcsUtc,
} from '../src/lib/ics'
import { formatCountdown, istWallTimeToUtc } from '../src/lib/ist'
import { upcomingForTemple } from '../src/lib/quota'
import { reportedTemple } from './fixtures/reported'

describe('ICS reminder generator', () => {
  it('writes a valid calendar with a 15-minute alarm before 10:00 AM IST', () => {
    const now = istWallTimeToUtc(2026, 12, 25, 20, 0)
    const quota = upcomingForTemple(getTemple('tirumala')!, now).find((item) => item.ruleId === 'ttd-sed')
    expect(quota).toBeTruthy()
    const ics = buildQuotaIcs(quota!, now)

    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true)
    expect(ics).toContain('VERSION:2.0')
    expect(ics).toContain('BEGIN:VEVENT')
    expect(ics).toContain('BEGIN:VALARM')
    expect(ics).toContain('TRIGGER:-PT15M')
    expect(ics).toContain('END:VALARM')
    expect(ics).toContain('END:VEVENT')
    expect(ics.trimEnd().endsWith('END:VCALENDAR')).toBe(true)
    expect(ics).toContain(`DTSTART:${toIcsUtc(istWallTimeToUtc(2027, 1, 24, 10, 0))}`)
    expect(ics).toContain('https://ttdevasthanams.ap.gov.in')
    expect(ics.includes('\n') && !ics.includes('\r\n')).toBe(false)
    expect(ics).toContain('SUMMARY:Expected:')
    expect(ics).toContain('TRIGGER:-P1D')
    expect(ics).toContain('SEQUENCE:0')
    expect(ics).toContain('PRODID:-//Darshan Slot//Quota Reminder//EN')
    // Long description lines are folded per RFC 5545, so read the text unfolded.
    expect(ics.replace(/\r\n /g, '')).toContain('Darshan Slot reminder.')
  })

  it('labels a press-reported date Reported, never Expected, in the reminder and Google link', () => {
    const now = istWallTimeToUtc(2026, 12, 25, 20, 0)
    const quota = upcomingForTemple(reportedTemple, now).find((item) => item.ruleId === 'sabarimala-makara-1')
    expect(quota?.sourceKind).toBe('news-report')
    const ics = buildQuotaIcs(quota!, now)
    expect(ics).toContain('SUMMARY:Reported:')
    expect(ics).not.toContain('Expected opening')
    expect(ics).toContain('not yet confirmed by the trust')
    const unfolded = ics.replace(/\r\n /g, '')
    expect(unfolded).toContain('Source: https://keralakaumudi.com/')
    const gcal = decodeURIComponent(googleCalendarUrl(quota!).replace(/\+/g, ' '))
    expect(gcal).toContain('text=Reported:')
    expect(gcal).toContain('Source: https://keralakaumudi.com/')
  })

  it('links each Tirumala reminder to the notice its date rests on', () => {
    const now = istWallTimeToUtc(2026, 12, 25, 20, 0)
    const quota = upcomingForTemple(getTemple('tirumala')!, now).find((item) => item.ruleId === 'ttd-sed')
    const unfolded = buildQuotaIcs(quota!, now).replace(/\r\n /g, '')
    expect(unfolded).toContain('Source: https://news.tirumala.org/')
  })

  it('folds lines by UTF-8 bytes without splitting characters', () => {
    const folded = foldLine(`SUMMARY:${'₹'.repeat(40)}`)
    for (const line of folded.split('\r\n')) {
      expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75)
    }
    expect(folded.replace(/\r\n /g, '')).toBe(`SUMMARY:${'₹'.repeat(40)}`)
  })

  it('uses IST date (not UTC date) in icsFileName for early-morning IST openings', () => {
    const earlyIst = istWallTimeToUtc(2027, 1, 24, 0, 30) // 2027-01-23 19:00 UTC, but 24 Jan in IST
    const sample = {
      kind: 'expected-quota' as const,
      ruleId: 'early-seva',
      templeId: 'tirumala',
      templeName: 'Tirumala TTD',
      title: 'Early Seva',
      detail: 'Test',
      officialUrl: 'https://ttdevasthanams.ap.gov.in',
      officialDomain: 'ttdevasthanams.ap.gov.in',
      opensAt: earlyIst,
      opensAtIstLabel: 'Sun, 24 Jan 2027, 12:30 am',
      forLabel: 'April 2027',
      msUntil: 10000,
    }
    expect(icsFileName(sample)).toBe('tirumala-early-seva-20270124.ics')
  })

  it('prefixes Google Calendar links with Expected: and includes expected-opening notice', () => {
    const now = istWallTimeToUtc(2026, 12, 25, 20, 0)
    const quota = upcomingForTemple(getTemple('tirumala')!, now).find((item) => item.ruleId === 'ttd-sed')!
    const url = new URL(googleCalendarUrl(quota))
    expect(url.searchParams.get('text')).toMatch(/^Expected: /)
    expect(url.searchParams.get('details')).toContain('Expected opening (trust confirms monthly)')
  })

  it('builds a valid multi-VEVENT .ics bundle for all 10 TTD quotas', () => {
    const now = istWallTimeToUtc(2026, 12, 25, 20, 0)
    const quotas = upcomingForTemple(getTemple('tirumala')!, now)
    expect(quotas.length).toBe(10)
    const bundle = buildQuotaBundleIcs(quotas, now)
    expect(bundle.match(/BEGIN:VEVENT/g)?.length).toBe(10)
    expect(bundle.match(/END:VEVENT/g)?.length).toBe(10)
    expect(bundle.match(/BEGIN:VCALENDAR/g)?.length).toBe(1)
    expect(bundle.match(/END:VCALENDAR/g)?.length).toBe(1)
    expect(bundleIcsFileName(quotas, 'ttd-2027-04')).toBe('darshanslot-ttd-2027-04-20261228.ics')
  })

  it('formats countdowns under 1 minute in seconds instead of "in 0 min"', () => {
    expect(formatCountdown(45_000)).toBe('in 45 sec')
    expect(formatCountdown(500)).toBe('in 1 sec')
    expect(formatCountdown(0)).toBe('opening now')
    expect(formatCountdown(65_000)).toBe('in 1 min')
  })
})
