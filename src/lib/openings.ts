import type { QuotaCadence, Temple } from '../types'
import { isoDate, getIstParts } from './ist'
import { awaitingAnnouncements, istDayStart, istIsoDate, releasesBetween, type ReleaseEvent } from './releases'

const DAY_MS = 24 * 60 * 60 * 1000
const HOUR_MS = 60 * 60 * 1000

/** How many days ahead the opening calendar looks, counting today as day 1. */
export const OPENING_WINDOW_DAYS = 30

/**
 * A booking whose opening the trust has not published yet for this window.
 * It is never placed on a day. `pattern` is what the trust's own recent notices said,
 * shown as a fact about those notices, not as a prediction.
 */
export interface NotAnnounced {
  temple: Temple
  ruleId: string
  title: string
  forLabel: string
  pattern: { day: number | 'first'; hour: number; minute: number } | null
  source?: string
  sourceUrl?: string
}

/** A booking with no fixed opening date: the trust opens slots on a rolling basis or says to check its portal. */
export interface NoFixedDate {
  temple: Temple
  ruleId: string
  title: string
}

export interface OpeningWindow {
  /** First instant shown: 24 hours ago, so an opening that just happened stays visible for a day. */
  from: Date
  /** IST midnight at the end of the last day in the window (exclusive). */
  to: Date
  /** Every IST date in the window, today first. */
  days: string[]
  /** Openings the trust itself has published (official notice). The only ones placed on a day. */
  confirmed: ReleaseEvent[]
  notAnnounced: NotAnnounced[]
  noFixedDate: NoFixedDate[]
}

function patternOf(cadence: QuotaCadence): NotAnnounced['pattern'] {
  if (cadence.kind === 'monthly') return { day: cadence.day, hour: cadence.hour, minute: cadence.minute }
  if (cadence.kind === 'monthStart') return { day: 'first', hour: cadence.hour, minute: cadence.minute }
  return null
}

/**
 * Every booking opening across temples for the next `days` days, split three ways:
 * confirmed by the trust (dated), not yet announced (no date shown), and no fixed date.
 * Only confirmed openings ever carry a date, a time or a reminder.
 */
export function openingWindow(temples: Temple[], now: Date, days = OPENING_WINDOW_DAYS): OpeningWindow {
  const start = istDayStart(now)
  const to = new Date(start.getTime() + days * DAY_MS)
  const from = new Date(Math.min(start.getTime(), now.getTime() - 24 * HOUR_MS))
  const events = releasesBetween(temples, from, to, now)

  const confirmed = events.filter((event) => event.trust.kind === 'confirmed' && event.state !== 'past')

  const confirmedRules = new Set(confirmed.map((event) => event.ruleId))
  const seen = new Set<string>()
  const notAnnounced: NotAnnounced[] = []
  for (const event of events) {
    if (event.trust.kind === 'confirmed' || confirmedRules.has(event.ruleId) || seen.has(event.ruleId)) continue
    if (event.opensAt.getTime() < start.getTime()) continue
    seen.add(event.ruleId)
    const temple = temples.find((item) => item.id === event.templeId)
    const rule = temple?.quotas.find((item) => item.id === event.ruleId)
    if (!temple || !rule) continue
    notAnnounced.push({
      temple,
      ruleId: rule.id,
      title: rule.title,
      forLabel: event.forLabel,
      pattern: patternOf(rule.cadence),
      source: rule.source,
      sourceUrl: rule.sourceUrl,
    })
  }

  const noFixedDate = awaitingAnnouncements(temples).map(({ temple, ruleId, title }) => ({ temple, ruleId, title }))

  const dayList: string[] = []
  for (let i = 0; i < days; i += 1) dayList.push(istIsoDate(new Date(start.getTime() + i * DAY_MS + 12 * HOUR_MS)))

  return { from, to, days: dayList, confirmed, notAnnounced, noFixedDate }
}

/** Confirmed openings counted by IST date, for marking days on the grid. */
export function confirmedByDate(confirmed: ReleaseEvent[]): Map<string, number> {
  const map = new Map<string, number>()
  for (const event of confirmed) map.set(event.istDate, (map.get(event.istDate) ?? 0) + 1)
  return map
}

export interface GridCell {
  date: string
  day: number
  /** False for padding days before today or after the window: shown greyed, never marked. */
  inWindow: boolean
}

/** Weeks (Sunday first) covering the window, padded with real dates so the grid reads like a calendar. */
export function windowGrid(days: string[]): GridCell[][] {
  if (days.length === 0) return []
  const inWindow = new Set(days)
  const first = days[0]
  const [y, m, d] = first.split('-').map(Number)
  const firstUtc = Date.UTC(y, m - 1, d)
  const lead = new Date(firstUtc).getUTCDay()
  const total = Math.ceil((lead + days.length) / 7) * 7
  const weeks: GridCell[][] = []
  for (let i = 0; i < total; i += 1) {
    const date = new Date(firstUtc + (i - lead) * DAY_MS)
    const iso = isoDate(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate())
    if (i % 7 === 0) weeks.push([])
    weeks[weeks.length - 1].push({ date: iso, day: date.getUTCDate(), inWindow: inWindow.has(iso) })
  }
  return weeks
}

/** The last IST date in the window, for the heading. */
export function windowEnd(window: OpeningWindow): string {
  return window.days[window.days.length - 1] ?? istIsoDate(window.to)
}

export function todayIst(now: Date): string {
  const p = getIstParts(now)
  return isoDate(p.year, p.month, p.day)
}
