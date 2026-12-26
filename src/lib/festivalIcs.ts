/**
 * Festival calendar files and Google Calendar links.
 *
 * Kept free of runtime imports so scripts/prerender.mjs can load it straight into Node
 * and write one static .ics per festival per language at build time. The home page and
 * temple sheets then link to those files, so no calendar code ships to phones.
 */
import type { Festival, FestivalSource } from '../data/festivals'

const DAY_MS = 24 * 60 * 60 * 1000
const encoder = new TextEncoder()

export interface FestivalCalendarText {
  /** Event title, e.g. "Expected: Ram Navami (Ayodhya, Shirdi)". */
  summary: string
  /** Lines for the event body; the source link is added after them. */
  lines: string[]
}

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

function icsUtc(date: Date): string {
  return (
    `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}` +
    `T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`
  )
}

function escapeText(value: string): string {
  return value
    .replace(/\r\n|\r/g, '\n')
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;')
}

// RFC 5545: fold at 75 octets, never splitting a multi-byte UTF-8 character.
function fold(line: string): string {
  if (encoder.encode(line).length <= 75) return line
  const chunks: string[] = []
  let current = ''
  for (const char of line) {
    if (encoder.encode(current + char).length > 75) {
      chunks.push(current)
      current = ` ${char}`
    } else {
      current += char
    }
  }
  if (current) chunks.push(current)
  return chunks.join('\r\n')
}

function compact(iso: string): string {
  return iso.replace(/-/g, '')
}

function dayAfter(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day) + DAY_MS).toISOString().slice(0, 10)
}

function lastDay(festival: Pick<Festival, 'start' | 'end'>): string {
  return festival.end ?? festival.start
}

/** One all-day event. DTEND is exclusive, so it is the day after the last day. */
export function buildFestivalIcs(
  festival: Festival,
  source: FestivalSource,
  text: FestivalCalendarText,
  siteUrl: string,
  now: Date = new Date(),
): string {
  const description = [...text.lines, source.url].join('\n')
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Darshan Slot//Festival Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:festival-${festival.id}-${compact(festival.start)}@darshanslot`,
    `DTSTAMP:${icsUtc(now)}`,
    `DTSTART;VALUE=DATE:${compact(festival.start)}`,
    `DTEND;VALUE=DATE:${compact(dayAfter(lastDay(festival)))}`,
    'TRANSP:TRANSPARENT',
    `SUMMARY:${escapeText(text.summary)}`,
    `DESCRIPTION:${escapeText(description)}`,
    `URL:${siteUrl}/festivals/`,
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  return `${lines.map(fold).join('\r\n')}\r\n`
}

export function festivalGoogleUrl(festival: Festival, source: FestivalSource, text: FestivalCalendarText): string {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: text.summary,
    dates: `${compact(festival.start)}/${compact(dayAfter(lastDay(festival)))}`,
    ctz: 'Asia/Kolkata',
    details: [...text.lines, source.url].join('\n'),
  })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}
