/**
 * Offline yatra packs: a pilgrim saves one temple's page to the phone before a hill or
 * forest shrine with weak signal. Everything stays on the device (Cache Storage + one
 * localStorage entry). No server, no account, nothing leaves the phone.
 *
 * What a pack holds: the app shell (page, script, styles), that temple's guide chunk, the
 * reader's language files and the temple's static guide pages. Bookings, My temples and the
 * journal are already in localStorage, so they come along without being copied.
 *
 * Photos and chants load from Wikimedia and are left out on purpose: the page shows the
 * drawn sketch offline, and the bell sound is made by the browser.
 */

/** Written by scripts/prerender.mjs at build time and served as /offline-pack.json. */
export interface OfflineManifest {
  /** Changes with every deploy (the main script's hashed file name). */
  build: string
  /** Files every pack needs once: page, scripts, styles, icons. */
  shell: string[]
  /** Per temple: its guide chunk (if any) and its static guide pages, by language. */
  temples: Record<string, { files: string[]; pages: Record<string, string> }>
  /** Per language: the dictionary, names and prose chunks. */
  locales: Record<string, string[]>
}

export interface SavedPack {
  /** When the files were last downloaded, as an ISO string. */
  savedAt: string
  /** Languages saved with the pack. */
  locales: string[]
}

export interface PackStore {
  version: 1
  /** Build the saved shell came from. */
  build: string
  packs: Record<string, SavedPack>
}

export const PACKS_KEY = 'darshanslot-offline-packs'
export const MANIFEST_URL = '/offline-pack.json'
/** Cache names. The service worker keeps every cache whose name starts with PACK_PREFIX. */
export const PACK_PREFIX = 'darshanslot-pack-'
export const SHELL_CACHE = `${PACK_PREFIX}shell`
export const templeCacheName = (id: string) => `${PACK_PREFIX}t-${id}`
/** Query flag the service worker lets straight through to the network, so a save never copies a stale file. */
export const FRESH_PARAM = '__fresh'

const ID_RE = /^[a-z0-9-]{1,60}$/
const LOCALE_RE = /^[a-z]{2}$/
const PATH_RE = /^\/[A-Za-z0-9._~\-/]*$/

const EMPTY_STORE: PackStore = { version: 1, build: '', packs: {} }

function isPath(value: unknown): value is string {
  return typeof value === 'string' && value.length < 300 && PATH_RE.test(value) && !value.startsWith('//') && !value.includes('..')
}

/** Reads /offline-pack.json defensively: only same-site paths survive. */
export function parseManifest(input: unknown): OfflineManifest | null {
  if (!input || typeof input !== 'object') return null
  const raw = input as Record<string, unknown>
  if (typeof raw.build !== 'string' || !raw.build || !Array.isArray(raw.shell)) return null
  const shell = raw.shell.filter(isPath)
  if (!shell.includes('/')) return null
  const temples: OfflineManifest['temples'] = {}
  if (raw.temples && typeof raw.temples === 'object') {
    for (const [id, value] of Object.entries(raw.temples as Record<string, unknown>)) {
      if (!ID_RE.test(id) || !value || typeof value !== 'object') continue
      const v = value as { files?: unknown; pages?: unknown }
      const files = Array.isArray(v.files) ? v.files.filter(isPath) : []
      const pages: Record<string, string> = {}
      if (v.pages && typeof v.pages === 'object') {
        for (const [locale, path] of Object.entries(v.pages as Record<string, unknown>)) {
          if (LOCALE_RE.test(locale) && isPath(path)) pages[locale] = path
        }
      }
      temples[id] = { files, pages }
    }
  }
  const locales: OfflineManifest['locales'] = {}
  if (raw.locales && typeof raw.locales === 'object') {
    for (const [locale, files] of Object.entries(raw.locales as Record<string, unknown>)) {
      if (LOCALE_RE.test(locale) && Array.isArray(files)) locales[locale] = files.filter(isPath)
    }
  }
  return { build: raw.build, shell, temples, locales }
}

export function parseStore(raw: string | null): PackStore {
  if (!raw) return { ...EMPTY_STORE, packs: {} }
  try {
    const data = JSON.parse(raw) as Partial<PackStore>
    if (!data || data.version !== 1 || typeof data.packs !== 'object' || data.packs === null) return { ...EMPTY_STORE, packs: {} }
    const packs: Record<string, SavedPack> = {}
    for (const [id, pack] of Object.entries(data.packs)) {
      if (!ID_RE.test(id) || !pack || typeof pack !== 'object') continue
      const savedAt = typeof pack.savedAt === 'string' && !Number.isNaN(Date.parse(pack.savedAt)) ? pack.savedAt : null
      if (!savedAt) continue
      const locales = Array.isArray(pack.locales) ? pack.locales.filter((l): l is string => typeof l === 'string' && LOCALE_RE.test(l)) : []
      packs[id] = { savedAt, locales: locales.length ? locales : ['en'] }
    }
    return { version: 1, build: typeof data.build === 'string' ? data.build : '', packs }
  } catch {
    return { ...EMPTY_STORE, packs: {} }
  }
}

/** Shell files plus the language files for every language used by any saved pack. */
export function shellFiles(manifest: OfflineManifest, locales: Iterable<string>): string[] {
  const out = new Set(manifest.shell)
  for (const locale of locales) for (const file of manifest.locales[locale] ?? []) out.add(file)
  return [...out]
}

/** A temple's own files: guide chunk and its guide page in English and the chosen languages. */
export function templeFiles(manifest: OfflineManifest, templeId: string, locales: Iterable<string>): string[] {
  const entry = manifest.temples[templeId]
  if (!entry) return []
  const out = new Set(entry.files)
  for (const locale of ['en', ...locales]) {
    const page = entry.pages[locale]
    if (page) out.add(page)
  }
  return [...out]
}

/** The app page that opens this temple, as the app links it. */
export function templeAppPath(templeId: string): string {
  return `/?temple=${encodeURIComponent(templeId)}`
}

export function freshUrl(path: string, stamp: number): string {
  return `${path}${path.includes('?') ? '&' : '?'}${FRESH_PARAM}=${stamp}`
}

/** "Saved today", "saved 3 days ago" style age in whole days, by the phone's clock. */
export function packAgeDays(savedAt: string, now: Date): number {
  const ms = now.getTime() - Date.parse(savedAt)
  return Math.max(0, Math.floor(ms / 86_400_000))
}

/** A pack older than this gets a stronger nudge to refresh before travel. */
export const STALE_PACK_DAYS = 7

/* ---------------- Cache Storage work (browser only) ---------------- */

export interface PackDeps {
  caches: CacheStorage
  fetch: typeof fetch
  storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
  now: () => Date
}

export function offlineSupported(): boolean {
  return typeof window !== 'undefined' && 'caches' in window && 'serviceWorker' in navigator && window.isSecureContext
}

export function browserDeps(): PackDeps {
  return { caches: window.caches, fetch: window.fetch.bind(window), storage: window.localStorage, now: () => new Date() }
}

export function readStore(deps: Pick<PackDeps, 'storage'>): PackStore {
  try {
    return parseStore(deps.storage.getItem(PACKS_KEY))
  } catch {
    return { ...EMPTY_STORE, packs: {} }
  }
}

function writeStore(deps: Pick<PackDeps, 'storage'>, store: PackStore): void {
  if (Object.keys(store.packs).length === 0) deps.storage.removeItem(PACKS_KEY)
  else deps.storage.setItem(PACKS_KEY, JSON.stringify(store))
  notify()
}

const listeners = new Set<() => void>()
function notify() {
  for (const listener of listeners) listener()
}
export function subscribePacks(listener: () => void): () => void {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key === PACKS_KEY) listener()
  }
  if (typeof window !== 'undefined') window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    if (typeof window !== 'undefined') window.removeEventListener('storage', onStorage)
  }
}

export async function fetchManifest(deps: Pick<PackDeps, 'fetch' | 'now'>): Promise<OfflineManifest> {
  const response = await deps.fetch(freshUrl(MANIFEST_URL, deps.now().getTime()), { cache: 'no-store' })
  if (!response.ok) throw new Error(`manifest ${response.status}`)
  const manifest = parseManifest(await response.json())
  if (!manifest) throw new Error('manifest unreadable')
  return manifest
}

/** Downloads every file first, then writes them all, so a dropped signal never leaves half a pack. */
async function fill(deps: PackDeps, cacheName: string, files: string[], stamp: number): Promise<void> {
  const responses = await Promise.all(
    files.map(async (path) => {
      const response = await deps.fetch(freshUrl(path, stamp), { cache: 'no-store', credentials: 'same-origin' })
      if (!response.ok) throw new Error(`${path} ${response.status}`)
      return [path, response] as const
    }),
  )
  await deps.caches.delete(cacheName)
  const cache = await deps.caches.open(cacheName)
  await Promise.all(responses.map(([path, response]) => cache.put(path, response)))
}

/**
 * Saves (or refreshes) one temple's pack. When the site has changed since the shell was saved,
 * the shell and every other saved pack are refreshed too, so all saved files come from one build.
 */
export async function savePack(deps: PackDeps, templeId: string, locale: string): Promise<SavedPack> {
  const manifest = await fetchManifest(deps)
  if (!manifest.temples[templeId]) throw new Error('unknown temple')
  const store = readStore(deps)
  const savedAt = deps.now().toISOString()
  const stamp = deps.now().getTime()
  const previous = store.packs[templeId]
  const locales = [...new Set([...(previous?.locales ?? []), locale].filter((l) => LOCALE_RE.test(l)))]
  const next: PackStore = { version: 1, build: manifest.build, packs: { ...store.packs, [templeId]: { savedAt, locales } } }
  const allLocales = new Set(Object.values(next.packs).flatMap((p) => p.locales))
  const rebuild = store.build !== manifest.build
  await fill(deps, SHELL_CACHE, shellFiles(manifest, allLocales), stamp)
  const others = rebuild ? Object.keys(next.packs).filter((id) => id !== templeId && manifest.temples[id]) : []
  for (const id of [templeId, ...others]) {
    await fill(deps, templeCacheName(id), templeFiles(manifest, id, next.packs[id].locales), stamp)
    if (id !== templeId) next.packs[id] = { ...next.packs[id], savedAt }
  }
  // A temple the new build no longer has: drop it rather than keep files that no longer open.
  for (const id of Object.keys(next.packs)) {
    if (!manifest.temples[id]) {
      delete next.packs[id]
      await deps.caches.delete(templeCacheName(id))
    }
  }
  writeStore(deps, next)
  return next.packs[templeId]
}

export async function removePack(deps: Pick<PackDeps, 'caches' | 'storage'>, templeId: string): Promise<void> {
  const store = readStore(deps)
  await deps.caches.delete(templeCacheName(templeId))
  const packs = { ...store.packs }
  delete packs[templeId]
  if (Object.keys(packs).length === 0) await deps.caches.delete(SHELL_CACHE)
  writeStore(deps, { ...store, packs })
}

export async function removeAllPacks(deps: Pick<PackDeps, 'caches' | 'storage'>): Promise<void> {
  const names = await deps.caches.keys()
  await Promise.all(names.filter((name) => name.startsWith(PACK_PREFIX)).map((name) => deps.caches.delete(name)))
  writeStore(deps, { ...EMPTY_STORE, packs: {} })
}

/**
 * On an online visit, quietly bring saved packs up to the latest deploy, so a pack saved last
 * week holds this week's timings. Skipped when the phone asks to save data.
 */
export async function refreshIfOutdated(deps: PackDeps): Promise<boolean> {
  const store = readStore(deps)
  const ids = Object.keys(store.packs)
  if (ids.length === 0) return false
  const manifest = await fetchManifest(deps)
  if (manifest.build === store.build) return false
  // Re-saving one pack on a new build refreshes the shell and every other pack, languages kept.
  const first = ids[0]
  await savePack(deps, first, store.packs[first].locales[0] ?? 'en')
  return true
}
