import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { TEMPLES, getTemple } from '../src/data/temples'
import { makeTranslator } from '../src/i18n'
import {
  BOOKINGS_FILE_KIND,
  MAX_BOOKINGS,
  daysUntil,
  dueSoon,
  exportBookings,
  importBookings,
  normalizeBooking,
  parseBookings,
  personalNumberIn,
  removeBooking,
  splitBookings,
  upsertBooking,
  type Booking,
} from '../src/lib/bookings'
import {
  bookingCalendarText,
  bookingGoogleCalendarUrl,
  buildBookingIcs,
  dayBeforeTrigger,
  morningTrigger,
} from '../src/lib/bookingIcs'

const known = new Set(TEMPLES.map((temple) => temple.id))
// 31 Dec 2026, 11:30 am IST
const NOW = new Date('2026-12-31T06:00:00Z')

function booking(over: Partial<Booking> = {}): Booking {
  return { id: 'b1abc', templeId: 'tirumala', date: '2027-01-02', time: '10:00', kind: 'darshan', ref: 'TTD12345678', people: 2, note: '', ...over }
}

describe('saving bookings only keeps what we should', () => {
  it('drops unknown temples, bad dates and bad times', () => {
    expect(normalizeBooking({ ...booking(), templeId: 'nowhere' }, known)).toBeNull()
    expect(normalizeBooking({ ...booking(), date: '2027-02-30' }, known)).toBeNull()
    expect(normalizeBooking({ ...booking(), date: 'tomorrow' }, known)).toBeNull()
    expect(normalizeBooking({ ...booking(), time: '25:00' }, known)?.time).toBe('')
    expect(normalizeBooking({ ...booking(), kind: 'vip' }, known)?.kind).toBe('other')
    expect(normalizeBooking({ ...booking(), people: 999 }, known)?.people).toBe(50)
    expect(normalizeBooking({ ...booking(), people: 0 }, known)?.people).toBe(1)
  })

  it('never keeps an Aadhaar or phone number', () => {
    expect(personalNumberIn('1234 5678 9012', 'ref')).toBe('aadhaar')
    expect(personalNumberIn('my aadhaar 123456789012', 'note')).toBe('aadhaar')
    expect(personalNumberIn('call 98765 43210', 'note')).toBe('phone')
    expect(personalNumberIn('+91-9876543210', 'note')).toBe('phone')
    expect(personalNumberIn('Report at gate 2 by 9:30', 'note')).toBeNull()
    // A long booking number on its own is fine in the booking-number field.
    expect(personalNumberIn('987654321012', 'ref')).toBeNull()
    expect(normalizeBooking({ ...booking(), note: 'Aadhaar 1234 5678 9012' }, known)).toBeNull()
  })

  it('reads stored JSON safely and removes duplicates', () => {
    expect(parseBookings(null, TEMPLES)).toEqual([])
    expect(parseBookings('not json', TEMPLES)).toEqual([])
    expect(parseBookings('{"a":1}', TEMPLES)).toEqual([])
    const raw = JSON.stringify([booking(), booking(), booking({ id: 'b2xyz', templeId: 'nowhere' })])
    expect(parseBookings(raw, TEMPLES)).toHaveLength(1)
  })

  it('adds, edits and deletes', () => {
    let list = upsertBooking([], booking())
    list = upsertBooking(list, booking({ people: 4 }))
    expect(list).toHaveLength(1)
    expect(list[0].people).toBe(4)
    list = upsertBooking(list, booking({ id: 'b2xyz' }))
    expect(removeBooking(list, 'b1abc').map((item) => item.id)).toEqual(['b2xyz'])
  })
})

describe('upcoming, past and due soon follow the IST day', () => {
  it('splits and sorts', () => {
    const list = [
      booking({ id: 'later1', date: '2027-03-01' }),
      booking({ id: 'past01', date: '2026-12-30' }),
      booking({ id: 'today1', date: '2026-12-31', time: '' }),
      booking({ id: 'tmrw01', date: '2027-01-01', time: '06:00' }),
    ]
    const { upcoming, past } = splitBookings(list, NOW)
    expect(upcoming.map((item) => item.id)).toEqual(['today1', 'tmrw01', 'later1'])
    expect(past.map((item) => item.id)).toEqual(['past01'])
    expect(dueSoon(list, NOW).map((item) => item.id)).toEqual(['today1', 'tmrw01'])
  })

  it('counts days in IST, not UTC', () => {
    // 31 Dec 2026, 11:00 pm UTC is already 1 Jan 2027 in IST.
    const lateUtc = new Date('2026-12-31T23:00:00Z')
    expect(daysUntil({ date: '2027-01-01' }, lateUtc)).toBe(0)
  })
})

describe('moving to a new phone', () => {
  it('a saved copy comes back in whole', () => {
    const list = [booking(), booking({ id: 'b2xyz', templeId: 'sabarimala', note: 'Pamba route' })]
    const file = exportBookings(list, NOW)
    expect(JSON.parse(file).kind).toBe(BOOKINGS_FILE_KIND)
    const result = importBookings([], file, TEMPLES)
    expect(result).toMatchObject({ added: 2, updated: 0, skipped: 0, invalid: false })
    expect(result.bookings).toEqual(list)
  })

  it('merges by id and skips bad entries', () => {
    const file = JSON.stringify({ kind: BOOKINGS_FILE_KIND, version: 1, bookings: [booking({ people: 5 }), { templeId: 'x' }] })
    const result = importBookings([booking()], file, TEMPLES)
    expect(result).toMatchObject({ added: 0, updated: 1, skipped: 1 })
    expect(result.bookings[0].people).toBe(5)
  })

  it('refuses a file that is not ours', () => {
    expect(importBookings([], '{"bookings":[]}', TEMPLES).invalid).toBe(true)
    expect(importBookings([], 'hello', TEMPLES).invalid).toBe(true)
  })

  it('keeps no more than the limit', () => {
    const many = Array.from({ length: MAX_BOOKINGS + 20 }, (_, i) => booking({ id: `b${String(i).padStart(4, '0')}` }))
    expect(parseBookings(JSON.stringify(many), TEMPLES)).toHaveLength(MAX_BOOKINGS)
  })
})

describe('calendar reminders', () => {
  const t = makeTranslator('en')
  const temple = getTemple('tirumala')!

  it('timed booking: IST time in UTC, alarm the day before and at 6 am IST', () => {
    const b = booking()
    const ics = buildBookingIcs(b, bookingCalendarText(b, temple, 'Tirumala', t), NOW)
    // 10:00 IST = 04:30 UTC
    expect(ics).toContain('DTSTART:20270102T043000Z')
    expect(ics).toContain('TRIGGER:-P1D')
    expect(ics).toContain('TRIGGER:-PT240M') // 10:00 minus 4 h = 6:00 am
    expect(ics).toContain('SUMMARY:Tirumala: Darshan booking')
    expect(ics).toContain('TTD12345678')
    expect(ics.replace(/\r\n /g, '')).toContain(temple.officialUrl)
    for (const line of ics.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75)
  })

  it('early and all-day bookings still get sensible alarms', () => {
    expect(morningTrigger({ time: '03:00' })).toBe('-PT2H')
    expect(morningTrigger({ time: '' })).toBe('PT6H')
    expect(dayBeforeTrigger({ time: '' })).toBe('-PT6H')
    const b = booking({ time: '' })
    const ics = buildBookingIcs(b, bookingCalendarText(b, temple, 'Tirumala', t), NOW)
    expect(ics).toContain('DTSTART;VALUE=DATE:20270102')
    expect(ics).toContain('DTEND;VALUE=DATE:20270103')
  })

  it('Google Calendar link carries the IST zone', () => {
    const b = booking()
    const url = new URL(bookingGoogleCalendarUrl(b, bookingCalendarText(b, temple, 'Tirumala', t)))
    expect(url.hostname).toBe('calendar.google.com')
    expect(url.searchParams.get('ctz')).toBe('Asia/Kolkata')
    expect(url.searchParams.get('dates')).toBe('20270102T043000Z/20270102T053000Z')
  })
})

describe('nothing leaves the phone', () => {
  it('the bookings code never calls the network or the reminder worker', () => {
    for (const file of ['src/lib/bookings.ts', 'src/lib/useBookings.ts', 'src/lib/bookingIcs.ts', 'src/components/MyBookings.tsx', 'src/components/BookingDueBanner.tsx']) {
      const code = readFileSync(file, 'utf8')
      expect(code, file).not.toMatch(/fetch\(|XMLHttpRequest|sendBeacon|PUSH_WORKER_URL|workers\.dev/)
    }
  })
})
