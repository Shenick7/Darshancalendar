import { describe, expect, it } from 'vitest'
import { SITE_HOST } from '../src/lib/site'
import { TEMPLES, getTemple } from '../src/data/temples'
import { feedIcs, feedQuotas } from '../src/lib/feed'
import { istWallTimeToUtc } from '../src/lib/ist'
import { googleSubscribeUrl, webcalUrl } from '../src/lib/site'

const built = istWallTimeToUtc(2026, 12, 26, 0, 30)
const ttd = getTemple('tirumala')!

describe('subscribe-once calendar feed', () => {
  it('lists each TTD opening for the next six months, in IST-correct UTC', () => {
    const items = feedQuotas([ttd], built)
    // 8 three-month-ahead TTD quotas plus the monthly Alipiri homam, January to June 2027,
    // plus the one-off General Srivari Seva release on 28 Dec 2026.
    expect(items).toHaveLength(55)
    const sedJan = items.find((item) => item.ruleId === 'ttd-sed' && item.forLabel === 'April 2027')!
    // 24 Jan 2027, 10:00 AM IST is 04:30 UTC.
    expect(sedJan.opensAt.toISOString()).toBe('2027-01-24T04:30:00.000Z')
    expect(items.every((item) => item.opensAt.getTime() > built.getTime())).toBe(true)
  })

  it('includes fixed one-off openings once and skips daily portal checks', () => {
    const items = feedQuotas(TEMPLES, built)
    expect(items.filter((item) => item.ruleId === 'sabarimala-makara-1')).toHaveLength(1)
    // Reports disagree on the second Makaravilakku release (4 or 7 Jan), so it is not a calendar event.
    expect(items.filter((item) => item.ruleId === 'sabarimala-makara-2')).toHaveLength(0)
    expect(items.every((item) => item.kind === 'expected-quota')).toBe(true)
  })

  it('writes a named calendar that asks to be refreshed twice a day, with stable event ids', () => {
    const ics = feedIcs([ttd], 'Tirumala TTD quota openings (Darshan Slot)', built)
    expect(ics).toContain('X-WR-CALNAME:Tirumala TTD quota openings (Darshan Slot)')
    expect(ics).toContain('REFRESH-INTERVAL;VALUE=DURATION:PT12H')
    expect(ics).toContain('UID:ttd-sed-20270124T043000Z@darshanslot')
    expect(ics).toContain('SUMMARY:Expected: Tirumala TTD: ₹300 Special Entry Darshan')
    expect(ics.split('BEGIN:VEVENT')).toHaveLength(56)
    // A rebuild a day later keeps the same event ids, so calendars update rather than duplicate.
    const later = feedIcs([ttd], 'x', new Date(built.getTime() + 24 * 60 * 60 * 1000))
    expect(later).toContain('UID:ttd-sed-20270124T043000Z@darshanslot')
  })

  it('builds webcal and Google Calendar subscribe links for the feed', () => {
    expect(webcalUrl('/calendar/tirumala.ics')).toBe(`webcal://${SITE_HOST}/calendar/tirumala.ics`)
    const google = new URL(googleSubscribeUrl('/calendar/tirumala.ics'))
    expect(google.hostname).toBe('calendar.google.com')
    expect(google.searchParams.get('cid')).toBe(`webcal://${SITE_HOST}/calendar/tirumala.ics`)
  })
})
