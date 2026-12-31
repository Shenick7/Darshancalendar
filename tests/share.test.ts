import { describe, expect, it } from 'vitest'
import { SITE_URL } from '../src/lib/site'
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
    expect(url.searchParams.get('details')).toContain('Darshan Slot reminder.')
    expect(url.searchParams.get('text')).toContain('Expected:')
  })
})

describe('share text', () => {
  it('links back to the temple planner and labels the next opening as expected', () => {
    const text = shareText(ttd, sed, now)
    expect(text).toContain(`${SITE_URL}/?temple=tirumala`)
    expect(text).toContain('₹300 Special Entry Darshan for April 2027')
    expect(text).toContain('expected')
    expect(text).toContain('https://ttdevasthanams.ap.gov.in')
  })

  it('works when no dated release is known', () => {
    const text = shareText(getTemple('golden-temple')!, undefined, now)
    expect(text).not.toContain('Next:')
    expect(text).toContain('?temple=golden-temple')
  })

  it('keeps the X post within 280 characters including the link and uses expected wording', () => {
    const url = new URL(xShareUrl(ttd, sed))
    expect(url.searchParams.get('url')).toBe(`${SITE_URL}/?temple=tirumala`)
    const short = shortShareText(ttd, sed)
    expect(short).toContain('expected')
    // X counts every link as 23 characters.
    expect(short.length + 1 + 23).toBeLessThanOrEqual(280)
  })
})
