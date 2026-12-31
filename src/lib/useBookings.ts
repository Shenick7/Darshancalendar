import { useCallback, useSyncExternalStore } from 'react'
import { TEMPLES } from '../data/temples'
import { BOOKINGS_KEY, parseBookings, type Booking } from './bookings'

/**
 * One shared copy of the saved bookings for the whole page, kept in localStorage only.
 * The reminder line on Home and the list in My Yatra read the same store, and a change
 * in another tab shows up here too.
 */
let cache: Booking[] | null = null
const listeners = new Set<() => void>()

function read(): Booking[] {
  if (cache) return cache
  try {
    cache = parseBookings(window.localStorage.getItem(BOOKINGS_KEY), TEMPLES)
  } catch {
    cache = []
  }
  return cache
}

const EMPTY: Booking[] = []

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key !== BOOKINGS_KEY) return
    cache = null
    listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

function write(next: Booking[]): void {
  cache = next
  try {
    if (next.length === 0) window.localStorage.removeItem(BOOKINGS_KEY)
    else window.localStorage.setItem(BOOKINGS_KEY, JSON.stringify(next))
  } catch {
    /* private mode or full storage: keep them for this visit only */
  }
  for (const listener of listeners) listener()
}

export function useBookings(): [Booking[], (update: Booking[] | ((current: Booking[]) => Booking[])) => void] {
  const bookings = useSyncExternalStore(subscribe, read, () => EMPTY)
  const set = useCallback((update: Booking[] | ((current: Booking[]) => Booking[])) => {
    write(typeof update === 'function' ? update(read()) : update)
  }, [])
  return [bookings, set]
}
