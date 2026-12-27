import { FESTIVALS, type Festival } from '../data/festivals'
import { getIstParts, isoDate, parseIsoDate } from './ist'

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
