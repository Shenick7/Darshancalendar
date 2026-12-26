import type { Temple, UpcomingQuota } from '../types'
import {
  addIstMonths,
  clampDay,
  daysInMonth,
  formatIstDateTime,
  getIstParts,
  isoDate,
  istWallTimeToUtc,
  monthName,
  weekdayOfIstDate,
} from './ist'
import { quotaTrust, releaseState, type ReleaseState, type TrustLabel } from './trust'

export interface ReleaseEvent extends UpcomingQuota {
  /** IST calendar date of the opening, YYYY-MM-DD. */
  istDate: string
  trust: TrustLabel
  state: ReleaseState
}

/**
 * Every dated quota opening between `from` (inclusive) and `to` (exclusive), across temples.
 * Only `expected` rules with a monthly, month-start or fixed date are calendared. Daily
 * windows would fill every day and "check" rules have no date, so both are listed separately.
 */
export function releasesBetween(temples: Temple[], from: Date, to: Date, now: Date = new Date()): ReleaseEvent[] {
  const events: ReleaseEvent[] = []
  const start = getIstParts(from)
  const end = getIstParts(to)
  for (const temple of temples) {
    for (const rule of temple.quotas) {
      if (rule.status !== 'expected') continue
      const cadence = rule.cadence
      const occurrences: Array<{ opensAt: Date; forLabel: string }> = []
      if (cadence.kind === 'monthly' || cadence.kind === 'monthStart') {
        const day = cadence.kind === 'monthly' ? cadence.day : 1
        let cursor = { year: start.year, month: start.month }
        while (cursor.year < end.year || (cursor.year === end.year && cursor.month <= end.month)) {
          const opensAt = istWallTimeToUtc(cursor.year, cursor.month, clampDay(cursor.year, cursor.month, day), cadence.hour, cadence.minute)
          const target = addIstMonths(cursor.year, cursor.month, cadence.monthsAhead)
          occurrences.push({ opensAt, forLabel: `${monthName(target.month)} ${target.year}` })
          cursor = addIstMonths(cursor.year, cursor.month, 1)
        }
      } else if (cadence.kind === 'fixed') {
        occurrences.push({
          opensAt: istWallTimeToUtc(cadence.year, cadence.month, cadence.day, cadence.hour, cadence.minute),
          forLabel: cadence.forLabel,
        })
      }
      for (const occurrence of occurrences) {
        const t = occurrence.opensAt.getTime()
        if (t < from.getTime() || t >= to.getTime()) continue
        events.push({
          kind: 'expected-quota',
          ruleId: rule.id,
          templeId: temple.id,
          templeName: temple.shortName,
          title: rule.title,
          detail: rule.detail,
          officialUrl: temple.officialUrl,
          officialDomain: temple.officialDomain,
          opensAt: occurrence.opensAt,
          opensAtIstLabel: formatIstDateTime(occurrence.opensAt),
          forLabel: occurrence.forLabel,
          msUntil: t - now.getTime(),
          source: rule.source,
          sourceKind: rule.sourceKind,
          sourceUrl: rule.sourceUrl,
          istDate: istIsoDate(occurrence.opensAt),
          trust: quotaTrust(rule),
          state: releaseState(occurrence.opensAt, now),
        })
      }
    }
  }
  return events.sort((a, b) => a.opensAt.getTime() - b.opensAt.getTime() || a.templeName.localeCompare(b.templeName))
}

export function istIsoDate(date: Date): string {
  const p = getIstParts(date)
  return isoDate(p.year, p.month, p.day)
}

export function groupByIstDate(events: ReleaseEvent[]): Array<{ date: string; events: ReleaseEvent[] }> {
  const map = new Map<string, ReleaseEvent[]>()
  for (const event of events) {
    const list = map.get(event.istDate) ?? []
    list.push(event)
    map.set(event.istDate, list)
  }
  return [...map.entries()].map(([date, list]) => ({ date, events: list }))
}

/** Start of the IST day containing `date`, as a UTC instant. */
export function istDayStart(date: Date): Date {
  const p = getIstParts(date)
  return istWallTimeToUtc(p.year, p.month, p.day, 0, 0)
}

export interface MonthCell {
  date: string
  day: number
  weekday: number
}

/** Weeks (Sunday first) for a month grid; `null` pads the first and last week. */
export function monthGrid(year: number, month: number): Array<Array<MonthCell | null>> {
  const weeks: Array<Array<MonthCell | null>> = []
  let week: Array<MonthCell | null> = Array.from({ length: weekdayOfIstDate(year, month, 1) }, () => null)
  for (let day = 1; day <= daysInMonth(year, month); day += 1) {
    week.push({ date: isoDate(year, month, day), day, weekday: weekdayOfIstDate(year, month, day) })
    if (week.length === 7) {
      weeks.push(week)
      week = []
    }
  }
  if (week.length > 0) {
    while (week.length < 7) week.push(null)
    weeks.push(week)
  }
  return weeks
}

export function monthRange(year: number, month: number): { from: Date; to: Date } {
  const next = addIstMonths(year, month, 1)
  return { from: istWallTimeToUtc(year, month, 1, 0, 0), to: istWallTimeToUtc(next.year, next.month, 1, 0, 0) }
}

/** Rules with no dated release: shown as "Awaiting official announcement". */
export function awaitingAnnouncements(temples: Temple[]): Array<{ temple: Temple; ruleId: string; title: string; detail: string }> {
  const out: Array<{ temple: Temple; ruleId: string; title: string; detail: string }> = []
  for (const temple of temples) {
    for (const rule of temple.quotas) {
      if (rule.status === 'check') out.push({ temple, ruleId: rule.id, title: rule.title, detail: rule.detail })
    }
  }
  return out
}
