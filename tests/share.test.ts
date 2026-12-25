import { describe, expect, it } from 'vitest'
import { getTemple } from '../src/data/temples'
import { googleCalendarUrl } from '../src/lib/ics'
import { istWallTimeToUtc } from '../src/lib/ist'
import { upcomingForTemple } from '../src/lib/quota'
import { shareText, shortShareText, xShareUrl } from '../src/lib/share'

const now = istWallTimeToUtc(2026, 12, 25, 21, 0)
const ttd = getTemple('tirumala')!
const sed = upcomingForTemple(ttd, now).find((item) => item.ruleId === 'ttd-sed')!

describe('Google Calendar link', () => {
  it('sends the IST opening as UTC with an Asia/Kolkata display zone', () => {
    const url = new URL(googleCalendarUrl(sed))
    expect(url.hostname).toBe('calendar.google.com')
    expect(url.searchParams.get('action')).toBe('TEMPLATE')
    // 24 Jan 2027, 10:00 AM IST is 04:30 UTC.
    expect(url.searchParams.get('dates')).toBe('20270124T043000Z/20270124T050000Z')
    expect(url.searchParams.get('ctz')).toBe('Asia/Kolkata')
    expect(url.searchParams.get('details')).toContain('https://ttdevasthanams.ap.gov.in')
  })
})

describe('share text', () => {
  it('links back to the temple planner and names the next opening', () => {
    const text = shareText(ttd, sed, now)
    expect(text).toContain('https://darshancalendar.vercel.app/?temple=tirumala')
    expect(text).toContain('₹300 Special Entry Darshan for April 2027')
    expect(text).toContain('https://ttdevasthanams.ap.gov.in')
  })

  it('works when no dated release is known', () => {
    const text = shareText(getTemple('golden-temple')!, undefined, now)
    expect(text).not.toContain('Next:')
    expect(text).toContain('?temple=golden-temple')
  })

  it('keeps the X post within 280 characters including the link', () => {
    const url = new URL(xShareUrl(ttd, sed))
    expect(url.searchParams.get('url')).toBe('https://darshancalendar.vercel.app/?temple=tirumala')
    // X counts every link as 23 characters.
    expect(shortShareText(ttd, sed).length + 1 + 23).toBeLessThanOrEqual(280)
  })
})
