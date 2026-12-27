import type { Circuit } from '../data/circuits'
import type { Temple } from '../types'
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
 * The booking in this plan that opens soonest and has not opened yet.
 * Only dated openings count, so a circuit with none returns null rather than a guess.
 */
export function bookFirst(input: PilgrimageInput, temples: Temple[], now: Date): BookFirst | null {
  let best: BookFirst | null = null
  for (const stop of buildItinerary(input, temples, now)) {
    for (const step of stop.booking) {
      if (!step.opensAt || step.passed) continue
      if (!best || step.opensAt.getTime() < best.opensAt.getTime()) {
        best = { templeId: stop.temple.id, ruleId: step.ruleId, title: step.title, opensAt: step.opensAt }
      }
    }
  }
  return best
}
