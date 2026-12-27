import type { Circuit } from '../data/circuits'
import type { Temple } from '../types'
import { monthName, parseIsoDate } from './ist'
import { buildItinerary, type PilgrimageInput, type PilgrimageStop } from './pilgrimage'

/** Adds whole days to a YYYY-MM-DD date (calendar arithmetic, no time zone involved). */
export function addDaysIso(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number)
  const date = new Date(Date.UTC(y, m - 1, d + days))
  return date.toISOString().slice(0, 10)
}

/** One stop per temple, one day apart, starting on `startIso`. */
export function circuitStops(circuit: Circuit, startIso: string): PilgrimageStop[] {
  return circuit.templeIds.map((templeId, index) => ({ templeId, date: addDaysIso(startIso, index) }))
}

export interface BookFirst {
  templeId: string
  ruleId: string
  title: string
  opensAt: Date
}

/**
 * Monthly quotas are worked out for the visit date, so they always serve it. A one-off
 * (fixed) release only serves the visit when it is for that same month; otherwise a
 * February notice would be shown as the first step for a May trip.
 */
function servesVisit(kind: string, forLabel: string | undefined, visitIso: string): boolean {
  if (kind === 'monthly') return true
  if (kind !== 'fixed' || !forLabel) return false
  const visit = parseIsoDate(visitIso)
  return forLabel.includes(`${monthName(visit.month)} ${visit.year}`)
}

/**
 * The booking in this plan that opens soonest and has not opened yet.
 * Only dated openings count, so a circuit with none returns null rather than a guess.
 */
export function bookFirst(input: PilgrimageInput, temples: Temple[], now: Date): BookFirst | null {
  let best: BookFirst | null = null
  for (const stop of buildItinerary(input, temples, now)) {
    for (const step of stop.booking) {
      if (!step.opensAt || step.passed) continue
      if (!servesVisit(step.opensKind, step.forLabel, stop.date)) continue
      if (!best || step.opensAt.getTime() < best.opensAt.getTime()) {
        best = { templeId: stop.temple.id, ruleId: step.ruleId, title: step.title, opensAt: step.opensAt }
      }
    }
  }
  return best
}
