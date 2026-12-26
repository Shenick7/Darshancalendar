import type { PublishedHours } from '../data/devotee'
import { getIstParts } from './ist'

export type GlanceState =
  | { kind: 'open'; closes: string }
  | { kind: 'closed'; opens: string; tomorrow: boolean }
  | { kind: 'out-of-season' }

function minutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

function monthDay(month: number, day: number): number {
  return month * 100 + day
}

function parseMonthDay(mmdd: string): number {
  const [m, d] = mmdd.split('-').map(Number)
  return monthDay(m, d)
}

/** True when the IST date falls inside the timetable's season (the range may wrap past 31 Dec). */
export function inSeason(hours: Pick<PublishedHours, 'season'>, month: number, day: number): boolean {
  if (!hours.season) return true
  const from = parseMonthDay(hours.season.from)
  const to = parseMonthDay(hours.season.to)
  const today = monthDay(month, day)
  return from <= to ? today >= from && today <= to : today >= from || today <= to
}

/**
 * Where a temple stands right now against its published timetable, in IST.
 * This reads the timetable, not a live feed: festivals and special days can change it.
 */
export function todayAtGlance(hours: PublishedHours, now: Date = new Date()): GlanceState {
  const ist = getIstParts(now)
  if (!inSeason(hours, ist.month, ist.day)) return { kind: 'out-of-season' }
  const nowMin = ist.hour * 60 + ist.minute
  const sessions = [...hours.sessions].sort((a, b) => minutes(a.open) - minutes(b.open))
  for (const session of sessions) {
    if (nowMin >= minutes(session.open) && nowMin < minutes(session.close)) {
      return { kind: 'open', closes: session.close }
    }
    if (nowMin < minutes(session.open)) return { kind: 'closed', opens: session.open, tomorrow: false }
  }
  // After the last session: the first window tomorrow, if tomorrow is still in season.
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000)
  const next = getIstParts(tomorrow)
  if (!inSeason(hours, next.month, next.day)) return { kind: 'out-of-season' }
  return { kind: 'closed', opens: sessions[0].open, tomorrow: true }
}

/** "16:30" → "4:30 PM" in the visitor's language (digits stay as the locale writes them). */
export function formatHhmm(hhmm: string, localeTag = 'en-IN'): string {
  const [h, m] = hhmm.split(':').map(Number)
  const date = new Date(Date.UTC(2026, 0, 1, h - 5, m - 30))
  return new Intl.DateTimeFormat(localeTag, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    numberingSystem: 'latn',
    timeZone: 'Asia/Kolkata',
  }).format(date)
}
