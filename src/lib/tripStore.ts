import type { Temple } from '../types'
import { MAX_STOPS, sanitizeInput, type PilgrimageInput } from './pilgrimage'

/** The trip plan lives in this browser's storage only. */
export const TRIP_STORAGE_KEY = 'darshanslot:pilgrimage:v1'
/** Fired on window when a stop is added from a temple sheet, so an open planner refreshes. */
export const TRIP_CHANGED_EVENT = 'darshanslot:trip-changed'

export function readTrip(temples: Temple[], storage: Pick<Storage, 'getItem'> = window.localStorage): PilgrimageInput {
  try {
    const raw = storage.getItem(TRIP_STORAGE_KEY)
    return sanitizeInput(raw ? JSON.parse(raw) : null, temples)
  } catch {
    return sanitizeInput(null, temples)
  }
}

export type AddResult = 'added' | 'already' | 'full'

/** Adds one visit to the saved trip. Same temple on the same day is not added twice. */
export function addToTrip(
  input: PilgrimageInput,
  templeId: string,
  date: string,
  temples: Temple[],
): { input: PilgrimageInput; result: AddResult } {
  if (input.stops.some((stop) => stop.templeId === templeId && stop.date === date)) return { input, result: 'already' }
  if (input.stops.length >= MAX_STOPS) return { input, result: 'full' }
  return { input: sanitizeInput({ ...input, stops: [...input.stops, { templeId, date }] }, temples), result: 'added' }
}
