import { FESTIVALS, FESTIVAL_SOURCES, type Festival } from '../data/festivals'
import { escapeIcs, foldLine, toIcsUtc } from './ics'
import { getIstParts, isoDate, parseIsoDate } from './ist'
import { SITE_URL } from './site'

const DAY_MS = 24 * 60 * 60 * 1000

export function festivalEnd(festival: Pick<Festival, 'start' | 'end'>): string {
  return festival.end ?? festival.start
}

export function istToday(now: Date): string {
  const p = getIstParts(now)
  return isoDate(p.year, p.month, p.day)
}

/** Festivals not yet over (IST) within the next `days` days, soonest first. */
export function upcomingFestivals(now: Date, options: { templeId?: string; days?: number; list?: Festival[] } = {}): Festival[] {
  const { templeId, days = 366, list = FESTIVALS } = options
  const today = istToday(now)
  const { year, month, day } = parseIsoDate(today)
  const limit = new Date(Date.UTC(year, month - 1, day) + days * DAY_MS).toISOString().slice(0, 10)
  return list
    .filter((festival) => festivalEnd(festival) >= today && festival.start <= limit)
    .filter((festival) => !templeId || templeId === 'all' || festival.templeIds.includes(templeId))
    .sort((a, b) => a.start.localeCompare(b.start) || a.id.localeCompare(b.id))
}

/** Group by IST month key "YYYY-MM", keeping order. */
export function groupFestivalsByMonth(list: Festival[]): Array<{ key: string; year: number; month: number; festivals: Festival[] }> {
  const groups: Array<{ key: string; year: number; month: number; festivals: Festival[] }> = []
  for (const festival of list) {
    const key = festival.start.slice(0, 7)
    let group = groups[groups.length - 1]
    if (!group || group.key !== key) {
      const { year, month } = parseIsoDate(festival.start)
      group = { key, year, month, festivals: [] }
      groups.push(group)
    }
    group.festivals.push(festival)
  }
  return groups
}

/** Days from today (IST) until the festival starts; 0 when it is on now. */
export function daysUntilFestival(festival: Pick<Festival, 'start'>, now: Date): number {
  const today = parseIsoDate(istToday(now))
  const start = parseIsoDate(festival.start)
  const diff = Date.UTC(start.year, start.month - 1, start.day) - Date.UTC(today.year, today.month - 1, today.day)
  return Math.max(0, Math.round(diff / DAY_MS))
}

function compact(iso: string): string {
  return iso.replace(/-/g, '')
}

function dayAfter(iso: string): string {
  const { year, month, day } = parseIsoDate(iso)
  return new Date(Date.UTC(year, month - 1, day) + DAY_MS).toISOString().slice(0, 10)
}

export interface FestivalCalendarText {
  /** Event title, e.g. "Expected: Ram Navami (Ayodhya, Shirdi)". */
  summary: string
  /** Lines for the event body. */
  lines: string[]
}

/** One all-day event per festival. DTEND is exclusive, so it is the day after the last day. */
export function buildFestivalIcs(festival: Festival, text: FestivalCalendarText, now: Date = new Date()): string {
  const source = FESTIVAL_SOURCES[festival.sourceId]
  const description = [...text.lines, source.url].join('\n')
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Darshan Slot//Festival Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:festival-${festival.id}-${compact(festival.start)}@darshanslot`,
    `DTSTAMP:${toIcsUtc(now)}`,
    `DTSTART;VALUE=DATE:${compact(festival.start)}`,
    `DTEND;VALUE=DATE:${compact(dayAfter(festivalEnd(festival)))}`,
    'TRANSP:TRANSPARENT',
    `SUMMARY:${escapeIcs(text.summary)}`,
    `DESCRIPTION:${escapeIcs(description)}`,
    `URL:${SITE_URL}/#festivals`,
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  return `${lines.map(foldLine).join('\r\n')}\r\n`
}

export function festivalGoogleUrl(festival: Festival, text: FestivalCalendarText): string {
  const source = FESTIVAL_SOURCES[festival.sourceId]
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: text.summary,
    dates: `${compact(festival.start)}/${compact(dayAfter(festivalEnd(festival)))}`,
    ctz: 'Asia/Kolkata',
    details: [...text.lines, source.url].join('\n'),
  })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

export function festivalIcsFileName(festival: Festival): string {
  return `darshanslot-festival-${festival.id.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}-${compact(festival.start)}.ics`
}

export function downloadFestivalIcs(festival: Festival, text: FestivalCalendarText): void {
  const blob = new Blob([buildFestivalIcs(festival, text)], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = festivalIcsFileName(festival)
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
