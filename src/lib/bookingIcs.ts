import type { Temple } from '../types'
import type { Translator } from '../i18n'
import { escapeIcs, foldLine, toIcsUtc } from './ics'
import { bookingStart, type Booking, type BookingKind } from './bookings'

/**
 * Calendar entries for a saved booking. The reminders live in the person's own calendar
 * (an alarm the day before and one on the morning), so their dates never leave the phone.
 */

export const KIND_KEY: Record<BookingKind, 'bkKindDarshan' | 'bkKindSeva' | 'bkKindStay' | 'bkKindTravel' | 'bkKindOther'> = {
  darshan: 'bkKindDarshan',
  seva: 'bkKindSeva',
  stay: 'bkKindStay',
  travel: 'bkKindTravel',
  other: 'bkKindOther',
}

export interface BookingCalendarText {
  summary: string
  description: string
  location: string
}

type TempleBits = Pick<Temple, 'domainUnconfirmed' | 'officialUrl' | 'city' | 'state'>

export function bookingCalendarText(booking: Booking, temple: TempleBits, templeLabel: string, t: Translator): BookingCalendarText {
  const summary = t('bkCalSummary', { name: templeLabel, kind: t(KIND_KEY[booking.kind]) })
  const description = [
    booking.ref ? t('bkCalRef', { ref: booking.ref }) : '',
    t('bkCalPeople', { n: booking.people }),
    booking.note,
    temple.domainUnconfirmed ? t('checkerUnconfirmedTitle') : t('bkCalOfficial', { url: temple.officialUrl }),
    t('bkCalFoot'),
  ]
    .filter(Boolean)
    .join('\n')
  return { summary, description, location: `${temple.city}, ${temple.state}` }
}

function compactDate(iso: string): string {
  return iso.replace(/-/g, '')
}

function nextDay(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10)
}

/**
 * The morning alarm: 6:00 am IST on the day. For a booking earlier than 7:00 am that is
 * too close, so the alarm goes 2 hours before instead.
 */
export function morningTrigger(booking: Pick<Booking, 'time'>): string {
  if (!booking.time) return 'PT6H' // all-day entry: 6 hours after midnight
  const [hh, mm] = booking.time.split(':').map(Number)
  const minutes = hh * 60 + mm
  if (minutes < 7 * 60) return '-PT2H'
  return `-PT${minutes - 6 * 60}M`
}

export function dayBeforeTrigger(booking: Pick<Booking, 'time'>): string {
  // Timed: same clock time the day before. All-day: 6 pm the evening before.
  return booking.time ? '-P1D' : '-PT6H'
}

export function buildBookingIcs(booking: Booking, text: BookingCalendarText, now: Date = new Date()): string {
  const timing = booking.time
    ? (() => {
        const start = bookingStart(booking)
        const end = new Date(start.getTime() + 60 * 60 * 1000)
        return [`DTSTART:${toIcsUtc(start)}`, `DTEND:${toIcsUtc(end)}`]
      })()
    : [`DTSTART;VALUE=DATE:${compactDate(booking.date)}`, `DTEND;VALUE=DATE:${compactDate(nextDay(booking.date))}`]

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Darshan Slot//My bookings//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${booking.id}@darshanslot`,
    `DTSTAMP:${toIcsUtc(now)}`,
    ...timing,
    `SUMMARY:${escapeIcs(text.summary)}`,
    `DESCRIPTION:${escapeIcs(text.description)}`,
    `LOCATION:${escapeIcs(text.location)}`,
    'TRANSP:TRANSPARENT',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcs(text.summary)}`,
    `TRIGGER:${dayBeforeTrigger(booking)}`,
    'END:VALARM',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcs(text.summary)}`,
    `TRIGGER:${morningTrigger(booking)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  return `${lines.map(foldLine).join('\r\n')}\r\n`
}

/** Google Calendar on Android cannot open calendar files, so offer its own link too. */
export function bookingGoogleCalendarUrl(booking: Booking, text: BookingCalendarText): string {
  let dates: string
  if (booking.time) {
    const start = bookingStart(booking)
    dates = `${toIcsUtc(start)}/${toIcsUtc(new Date(start.getTime() + 60 * 60 * 1000))}`
  } else {
    dates = `${compactDate(booking.date)}/${compactDate(nextDay(booking.date))}`
  }
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: text.summary,
    dates,
    ctz: 'Asia/Kolkata',
    details: text.description,
    location: text.location,
  })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

export function bookingIcsFileName(booking: Booking): string {
  return `darshanslot-${booking.templeId}-${booking.date}.ics`
}

export function downloadFile(content: string, filename: string, type: string): void {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
