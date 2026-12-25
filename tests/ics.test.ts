import { describe, expect, it } from 'vitest'
import { getTemple } from '../src/data/temples'
import { buildQuotaIcs, toIcsUtc } from '../src/lib/ics'
import { istWallTimeToUtc } from '../src/lib/ist'
import { upcomingForTemple } from '../src/lib/quota'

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
  })
})
