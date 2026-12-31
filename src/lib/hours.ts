import type { HoursEvent, HoursSession, PublishedHours } from '../data/devotee'
import { getIstParts, istWallTimeToUtc, weekdayOfIstDate } from './ist'
import { dateFormat } from './dateFormat'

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
  return dateFormat(localeTag, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    numberingSystem: 'latn',
    timeZone: 'Asia/Kolkata',
  }).format(date)
}

/* ---------- Open now: the full picture for a temple page ---------- */

export type DayLabel = 'today' | 'tomorrow' | 'later'

export type OpenNowStatus =
  /** Inside a published darshan window. */
  | { kind: 'open'; until: Date }
  /** Between windows, and the next window is published. */
  | { kind: 'closed'; opens: Date; day: DayLabel }
  /** Closed now, and the source does not say when it reopens (the next day is not listed in full). */
  | { kind: 'closed-unlisted' }
  /** The source gives today's start time only, not its end. */
  | { kind: 'starts'; at: Date; started: boolean }
  /** The source gives a daily programme with no darshan windows: we never say open or closed. */
  | { kind: 'programme' }
  /** We cannot say: today is outside the timetable, a special day, or not listed by the source. */
  | { kind: 'check'; reason: 'out-of-season' | 'special-day' | 'not-listed' }

export interface TimedEvent {
  name: string
  at: Date
  end?: Date
  day: DayLabel
}

export interface OpenNowInfo {
  status: OpenNowStatus
  /** An aarti or ritual going on right now (only where the source gives its end). */
  nowEvent?: TimedEvent
  /** The next aarti or ritual within a day. */
  nextEvent?: TimedEvent
  /** Today's published windows and rituals, for the "today's timings" list. */
  today?: { sessions: Array<{ open: Date; close: Date }>; events: TimedEvent[]; startsAt?: Date }
}

type DayPlan =
  | { kind: 'ok'; sessions: HoursSession[]; events: HoursEvent[]; startsAt?: string }
  | { kind: 'out' | 'special' | 'not-listed' }

function isoOf(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

/** What the published timetable says for one IST calendar day. */
export function dayPlan(hours: PublishedHours, year: number, month: number, day: number): DayPlan {
  const iso = isoOf(year, month, day)
  if (hours.validFrom && iso < hours.validFrom) return { kind: 'out' }
  if (hours.validTo && iso > hours.validTo) return { kind: 'out' }
  if (!inSeason(hours, month, day)) return { kind: 'out' }
  if (hours.checkDays?.includes(iso.slice(5))) return { kind: 'special' }
  const weekday = weekdayOfIstDate(year, month, day) as 0 | 1 | 2 | 3 | 4 | 5 | 6
  if (hours.days && weekday in hours.days) {
    const own = hours.days[weekday]
    if (!own) return { kind: 'not-listed' }
    return { kind: 'ok', sessions: own.sessions, events: own.events ?? hours.events ?? [], startsAt: own.startsAt }
  }
  return { kind: 'ok', sessions: hours.sessions, events: hours.events ?? [] }
}

interface Span {
  open: Date
  close: Date
}

function spanFor(year: number, month: number, day: number, from: string, to: string): Span {
  const [fh, fm] = from.split(':').map(Number)
  const [th, tm] = to.split(':').map(Number)
  const open = istWallTimeToUtc(year, month, day, fh, fm)
  let close = istWallTimeToUtc(year, month, day, th, tm)
  // A close at or before the open runs past midnight (Tirumala's 8 PM to 1 AM window).
  if (close.getTime() <= open.getTime()) close = new Date(close.getTime() + 24 * 60 * 60 * 1000)
  return { open, close }
}

function dayOffset(now: Date, offset: number): { year: number; month: number; day: number } {
  const p = getIstParts(new Date(now.getTime() + offset * 24 * 60 * 60 * 1000))
  return { year: p.year, month: p.month, day: p.day }
}

function labelFor(now: Date, at: Date): DayLabel {
  const a = getIstParts(now)
  const b = getIstParts(at)
  const today = Date.UTC(a.year, a.month - 1, a.day)
  const that = Date.UTC(b.year, b.month - 1, b.day)
  const diff = Math.round((that - today) / 86_400_000)
  return diff <= 0 ? 'today' : diff === 1 ? 'tomorrow' : 'later'
}

/**
 * Where a temple stands right now against the timetable its trust publishes, in IST.
 * Reads the timetable only: it never guesses a missing day, season or closing time.
 */
export function openNow(hours: PublishedHours, now: Date = new Date()): OpenNowInfo {
  const plans = new Map<number, DayPlan & { date: { year: number; month: number; day: number } }>()
  for (let offset = -1; offset <= 7; offset += 1) {
    const date = dayOffset(now, offset)
    plans.set(offset, { ...dayPlan(hours, date.year, date.month, date.day), date })
  }
  const t = now.getTime()
  const spansOn = (offset: number): Span[] => {
    const plan = plans.get(offset)!
    if (plan.kind !== 'ok') return []
    return plan.sessions.map((s) => spanFor(plan.date.year, plan.date.month, plan.date.day, s.open, s.close))
  }
  const eventsOn = (offset: number): TimedEvent[] => {
    const plan = plans.get(offset)!
    if (plan.kind !== 'ok') return []
    const { year, month, day } = plan.date
    return plan.events.map((e) => {
      const [h, m] = e.at.split(':').map(Number)
      const at = istWallTimeToUtc(year, month, day, h, m)
      const end = e.end ? spanFor(year, month, day, e.at, e.end).close : undefined
      return { name: e.name, at, end, day: labelFor(now, at) }
    })
  }

  const today = plans.get(0)!
  // Still inside last night's window (it ran past midnight)?
  const overnight = spansOn(-1).find((s) => t >= s.open.getTime() && t < s.close.getTime())

  const events = [...eventsOn(-1), ...eventsOn(0), ...eventsOn(1)].sort((a, b) => a.at.getTime() - b.at.getTime())
  const nowEvent = events.find((e) => e.end && t >= e.at.getTime() && t < e.end.getTime())
  const nextEvent = events.find((e) => e.at.getTime() > t && e.at.getTime() - t <= 24 * 60 * 60 * 1000)
  const withEvents = (status: OpenNowStatus, list?: OpenNowInfo['today']): OpenNowInfo => ({
    status,
    nowEvent,
    nextEvent,
    today: list,
  })

  if (today.kind === 'special') return { status: { kind: 'check', reason: 'special-day' } }
  if (today.kind === 'out' || today.kind === 'not-listed') {
    if (overnight) return withEvents({ kind: 'open', until: overnight.close })
    return { status: { kind: 'check', reason: today.kind === 'out' ? 'out-of-season' : 'not-listed' } }
  }

  const okDay = today as Extract<DayPlan, { kind: 'ok' }> & { date: { year: number; month: number; day: number } }
  const todaySpans = spansOn(0)
  const todayEvents = eventsOn(0).sort((a, b) => a.at.getTime() - b.at.getTime())
  const startsAt = okDay.startsAt
    ? spanFor(okDay.date.year, okDay.date.month, okDay.date.day, okDay.startsAt, okDay.startsAt).open
    : undefined
  const list = { sessions: todaySpans, events: todayEvents, startsAt }

  if (hours.eventsOnly) return withEvents({ kind: 'programme' }, list)

  const current = overnight ?? todaySpans.find((s) => t >= s.open.getTime() && t < s.close.getTime())
  if (current) return withEvents({ kind: 'open', until: current.close }, list)

  if (startsAt) return withEvents({ kind: 'starts', at: startsAt, started: t >= startsAt.getTime() }, list)

  // The next published window, walking forward only through days the source lists in full.
  for (let offset = 0; offset <= 7; offset += 1) {
    const plan = plans.get(offset)!
    if (plan.kind !== 'ok') break
    const ok = plan as Extract<DayPlan, { kind: 'ok' }>
    if (ok.startsAt || ok.sessions.length === 0) break
    const next = spansOn(offset)
      .filter((s) => s.open.getTime() > t)
      .sort((a, b) => a.open.getTime() - b.open.getTime())[0]
    if (next) return withEvents({ kind: 'closed', opens: next.open, day: labelFor(now, next.open) }, list)
  }
  return withEvents({ kind: 'closed-unlisted' }, list)
}
