import { useSyncExternalStore } from 'react'
import { PACKS_KEY, parseStore, subscribePacks, type PackStore } from './offlinePack'

/** The saved offline packs, shared by every part of the page and updated when one is saved or removed. */
let lastRaw: string | null | undefined
let lastStore: PackStore = parseStore(null)

function read(): PackStore {
  let raw: string | null
  try {
    raw = window.localStorage.getItem(PACKS_KEY)
  } catch {
    raw = null
  }
  if (raw !== lastRaw) {
    lastRaw = raw
    lastStore = parseStore(raw)
  }
  return lastStore
}

const SERVER_STORE = parseStore(null)

export function useOfflinePacks(): PackStore {
  return useSyncExternalStore(subscribePacks, read, () => SERVER_STORE)
}

function subscribeOnline(listener: () => void): () => void {
  window.addEventListener('online', listener)
  window.addEventListener('offline', listener)
  return () => {
    window.removeEventListener('online', listener)
    window.removeEventListener('offline', listener)
  }
}

/** True while the phone reports a connection. */
export function useOnline(): boolean {
  return useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine,
    () => true,
  )
}
