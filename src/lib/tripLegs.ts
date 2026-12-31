import { FESTIVALS, type Festival } from '../data/festivals'
import { RAIL_BOOKING, SHRINE_TRANSPORT, STATE_BUS, STATE_BUS_UNCONFIRMED, type OfficialLink } from '../data/transport'
import type { Temple } from '../types'
import { addDaysIso } from './circuits'
import { escapeIcs, foldLine, toIcsUtc } from './ics'
import { festivalEnd } from './festivals'
import { sanitizeInput, type PilgrimageInput, type PilgrimageStop } from './pilgrimage'

/** Stops in visiting order: by date, then by the order they were added. */
export function orderedStops(stops: PilgrimageStop[]): PilgrimageStop[] {
  return stops
    .map((stop, index) => ({ stop, index }))
    .sort((a, b) => a.stop.date.localeCompare(b.stop.date) || a.index - b.index)
    .map(({ stop }) => stop)
}

/**
 * Moves the stop at `index` (in visiting order) one place earlier or later. The dates
 * stay where they are and the temples swap, so the trip keeps the days the pilgrim chose.
 */
export function moveStop(stops: PilgrimageStop[], index: number, direction: -1 | 1): PilgrimageStop[] {
  const ordered = orderedStops(stops)
  const other = index + direction
  if (index < 0 || index >= ordered.length || other < 0 || other >= ordered.length) return ordered
  const next = ordered.map((stop) => ({ ...stop }))
  const a = next[index].templeId
  next[index].templeId = next[other].templeId
  next[other].templeId = a
  return next
}

export interface TripLeg {
  /** Null for the journey to the first temple. */
  from: Temple | null
  to: Temple
  /** Calendar days between the two visit dates, from the pilgrim's own dates. Null for the first leg. */
  daysAfter: number | null
  links: OfficialLink[]
  /** States on this leg whose bus site we could not confirm. */
  busUnconfirmed: string[]
}

function daysBetween(fromIso: string, toIso: string): number {
  const a = Date.parse(`${fromIso}T00:00:00Z`)
  const b = Date.parse(`${toIso}T00:00:00Z`)
  return Math.round((b - a) / 86_400_000)
}

/** Official links for each leg: train booking, the state buses at both ends, and the shrine's own services. */
export function tripLegs(stops: PilgrimageStop[], temples: Temple[]): TripLeg[] {
  const byId = new Map(temples.map((temple) => [temple.id, temple]))
  const ordered = orderedStops(stops).filter((stop) => byId.has(stop.templeId))
  return ordered.map((stop, index) => {
    const to = byId.get(stop.templeId)!
    const previous = index > 0 ? ordered[index - 1] : null
    const from = previous ? byId.get(previous.templeId)! : null
    const states = [...new Set([from?.state, to.state].filter((state): state is string => Boolean(state)))]
    const links: OfficialLink[] = [RAIL_BOOKING]
    const seen = new Set([RAIL_BOOKING.url])
    for (const state of states) {
      const bus = STATE_BUS[state]
      if (bus && !seen.has(bus.url)) {
        links.push(bus)
        seen.add(bus.url)
      }
    }
    for (const link of SHRINE_TRANSPORT[to.id] ?? []) {
      if (!seen.has(link.url)) {
        links.push(link)
        seen.add(link.url)
      }
    }
    return {
      from,
      to,
      daysAfter: previous ? daysBetween(previous.date, stop.date) : null,
      links,
      busUnconfirmed: states.filter((state) => !STATE_BUS[state] && STATE_BUS_UNCONFIRMED.includes(state)),
    }
  })
}

export interface NearbyFestival {
  festival: Festival
  /** True when the visit date falls inside the festival itself. */
  onDay: boolean
}

/** Dated festivals at this temple on the visit date or within `window` days of it. */
export function festivalsNear(templeId: string, date: string, window = 3, list: Festival[] = FESTIVALS): NearbyFestival[] {
  return list
    .filter((festival) => festival.templeIds.includes(templeId))
    .filter((festival) => addDaysIso(festival.start, -window) <= date && date <= addDaysIso(festivalEnd(festival), window))
    .map((festival) => ({ festival, onDay: festival.start <= date && date <= festivalEnd(festival) }))
    .sort((a, b) => a.festival.start.localeCompare(b.festival.start))
}

export interface StopCalendarText {
  summary: string
  description: string
}

function compact(date: string): string {
  return date.replace(/-/g, '')
}

/** All-day calendar events, one per visit. The pilgrim's own dates; nothing is booked. */
export function buildTripIcs(
  stops: Array<{ temple: Temple; date: string; text: StopCalendarText }>,
  now: Date = new Date(),
): string {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Darshan Slot//Trip planner//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH']
  for (const { temple, date, text } of stops) {
    lines.push(
      'BEGIN:VEVENT',
      `UID:trip-${temple.id}-${compact(date)}@darshanslot`,
      `DTSTAMP:${toIcsUtc(now)}`,
      `DTSTART;VALUE=DATE:${compact(date)}`,
      `DTEND;VALUE=DATE:${compact(addDaysIso(date, 1))}`,
      'TRANSP:TRANSPARENT',
      `SUMMARY:${escapeIcs(text.summary)}`,
      `DESCRIPTION:${escapeIcs(text.description)}`,
      `URL:${temple.officialUrl}`,
      'END:VEVENT',
    )
  }
  lines.push('END:VCALENDAR')
  return `${lines.map(foldLine).join('\r\n')}\r\n`
}

export const PLAN_FILE_KIND = 'darshanslot-trip-plan'

/** A plan as a file the pilgrim keeps. No names, phone numbers or IDs are ever in it. */
export function exportPlanFile(input: PilgrimageInput, now: Date = new Date()): string {
  return JSON.stringify({ kind: PLAN_FILE_KIND, version: 1, savedAt: now.toISOString(), plan: input }, null, 2)
}

/** Reads a saved plan file. Anything unexpected is dropped; a file of another kind is refused. */
export function importPlanFile(text: string, temples: Temple[]): PilgrimageInput | null {
  try {
    const data = JSON.parse(text) as unknown
    if (!data || typeof data !== 'object') return null
    const record = data as Record<string, unknown>
    if (record.kind !== PLAN_FILE_KIND || !record.plan) return null
    return sanitizeInput(record.plan, temples)
  } catch {
    return null
  }
}
