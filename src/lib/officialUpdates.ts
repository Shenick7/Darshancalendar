/**
 * "What changed this week": new lines on each temple's official pages, in the page's own words.
 *
 * The temple data check (scripts/check-sources.mjs, run by .github/workflows/data-freshness.yml
 * four times a day) reads every official page and keeps a memory of the lines it has seen.
 * A line counts as new only when all of these hold:
 *   - no run in the last 30 days saw it on that page (menus, sidebars and rotating boxes repeat);
 *   - it was still there at the next run, about six hours later (passing banners drop out);
 *   - it reads like a pilgrim notice (darshan quota, booking, tickets, timings, closures, dress
 *     code, registration...), not a visitor counter, a clock, the weather or a headline;
 *   - the page has been watched for at least 3 days, so the memory is warm.
 * A line counts as taken off only after it had stood for 3 days and stayed gone for a run.
 * A page that keeps producing new lines on 4 of the last 7 days is held back as too busy.
 *
 * The check writes only src/data/official-updates.json. It never edits a temple fact; a person
 * still reads the page and updates the site. The site shows each line quoted, linked to the
 * page, and only for pages that are official (temple, trust or government) in src/data today.
 *
 * Kept free of runtime imports so Node (the check and the prerender) can load it directly.
 */
import type { SourceRef } from '../data/devotee'

export const UPDATE_WINDOW_DAYS = 7
export const LOG_KEEP_DAYS = 30
export const WARM_UP_DAYS = 3
export const REMOVAL_MIN_DAYS = 3
export const BUSY_PAGE_DAYS = 4
export const STALE_CHECK_HOURS = 48
export const MAX_LINE = 200
export const MAX_ADDED = 3
export const MAX_REMOVED = 2
/** More new lines than this in one go reads as a redesign, not a notice. */
export const MANY_LINES = 12

const DAY_MS = 86_400_000
const IST_MS = 5.5 * 3_600_000

export interface OfficialUpdate {
  /** IST day the check first saw the change, YYYY-MM-DD. */
  day: string
  url: string
  /** Our own name for the page, from src/data (never the page's words). */
  label: string
  templeIds: string[]
  /** New lines, the page's own words, trimmed. */
  added: string[]
  /** Lines taken off the page, the page's own words, trimmed. */
  removed: string[]
  /** Much of the page changed at once (a redesign); open it to see. */
  many?: boolean
}

export interface OfficialUpdatesLog {
  /** IST day the first check wrote this log. */
  startedOn: string | null
  /** When the last check that wrote this file ran (ISO). */
  lastCheck: string | null
  updates: OfficialUpdate[]
}

export const EMPTY_LOG: OfficialUpdatesLog = { startedOn: null, lastCheck: null, updates: [] }

export function istDay(date: Date): string {
  return new Date(date.getTime() + IST_MS).toISOString().slice(0, 10)
}

function dayDiff(fromDay: string, toDay: string): number {
  return Math.round((Date.parse(`${toDay}T00:00:00Z`) - Date.parse(`${fromDay}T00:00:00Z`)) / DAY_MS)
}

/* ---------- which pages are official ---------- */

interface TempleLike {
  id: string
  shortName: string
  officialUrl: string
  domainUnconfirmed?: boolean
}

const OFFICIAL_KINDS = new Set(['temple', 'government'])

/**
 * The official pages for one temple: its trust or government sources, the dress, hours and
 * visit-rule sources, and its portal when the domain is confirmed. News and unconfirmed sites
 * are left out, so they never appear in the feed.
 */
export function officialPagesFor(
  temple: TempleLike,
  sources: SourceRef[] | undefined,
  extraSources: Array<{ templeId: string; source: SourceRef }> = [],
): Array<{ url: string; label: string }> {
  const out = new Map<string, string>()
  const add = (url: string, label: string) => {
    if (/^https:\/\/[^\s"'<>]+$/.test(url) && !out.has(url)) out.set(url, label)
  }
  for (const source of sources ?? []) if (OFFICIAL_KINDS.has(source.kind)) add(source.url, source.label)
  for (const entry of extraSources) if (entry.templeId === temple.id && OFFICIAL_KINDS.has(entry.source.kind)) add(entry.source.url, entry.source.label)
  if (!temple.domainUnconfirmed) add(temple.officialUrl, `${temple.shortName} official site`)
  return [...out].map(([url, label]) => ({ url, label }))
}

/* ---------- which lines count ---------- */

/** Words that make a line read like a pilgrim notice, in English and the scripts temple sites use. */
const NOTICE = [
  /\bquotas?\b/i,
  /\breleas(e|ed|es|ing)\b/i,
  /\bbook(ing|ings)\b/i,
  /\btickets?\b/i,
  /\btokens?\b/i,
  /\bseva(s)?\b/i,
  /\btimings?\b/i,
  /\bclos(ed|ure|ures)\b/i,
  /\bsuspend(ed|s)?\b|\bsuspension\b/i,
  /\breopen(s|ed|ing)?\b/i,
  /\bnotice\b/i,
  /\bnotification\b/i,
  /\bschedule\b/i,
  /\bregistration\b/i,
  /\bdress code\b/i,
  /\bentry\b/i,
  /\bqueue\b/i,
  /\bslots?\b/i,
  /\bcancel(led|lation)?\b/i,
  /\badvisory\b/i,
  /\bspecial darshan\b|\bdarshan (time|hours|closed|open)/i,
  /\bpass(es)?\b/i,
  // Hindi, Marathi
  /कोटा|बुकिंग|टिकट|सूचना|पंजीकरण|नोंदणी|बंद रहे|दर्शन समय|दर्शन का समय|आरती का समय/,
  // Telugu
  /కోటా|టికెట్|విడుదల|బుకింగ్|ప్రకటన|నమోదు/,
  // Tamil
  /முன்பதிவு|டிக்கெட்|அறிவிப்பு|ஒதுக்கீடு/,
  // Kannada
  /ಟಿಕೆಟ್|ಬುಕಿಂಗ್|ಸೂಚನೆ|ಪ್ರಕಟಣೆ/,
  // Malayalam
  /ബുക്കിംഗ്|ടിക്കറ്റ്|അറിയിപ്പ്|രജിസ്ട്രേഷൻ/,
  // Gujarati
  /બુકિંગ|ટિકિટ|સૂચના|જાહેરાત/,
  // Bengali, Odia, Punjabi
  /টিকিট|বুকিং|বিজ্ঞপ্তি|ବୁକିଂ|ଟିକେଟ|ବିଜ୍ଞପ୍ତି|ਬੁਕਿੰਗ|ਸੂਚਨਾ/,
]

/** Lines that change by themselves and say nothing about the temple. */
const NOISE = [
  /^[\d\s.,:;/|()+-]+(am|pm)?$/i, // counters, clocks, bare dates
  /\b(temp(erature)?|humidity|weather)\b/i,
  /^(mon|tues|wednes|thurs|fri|satur|sun)day,?\s/i,
  /^(feedback|share|print|home|menu|search|login|sign in)\b/i,
  /visitors?\b.*\d/i,
  /^(last updated|updated on|page generated)\b/i,
]

export function isNoise(line: string): boolean {
  return NOISE.some((re) => re.test(line))
}

export function readsLikeNotice(line: string): boolean {
  return line.length >= 12 && !isNoise(line) && NOTICE.some((re) => re.test(line))
}

/** Plain, short, single-line text, safe to quote. */
export function cleanLine(line: string): string {
  const text = String(line)
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return text.length > MAX_LINE ? `${text.slice(0, MAX_LINE - 1).trimEnd()}…` : text
}

/** A short, stable key for a line (FNV-1a, 32 bit, plus length). */
export function lineKey(line: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < line.length; i++) {
    h ^= line.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return `${(h >>> 0).toString(36)}${line.length.toString(36)}`
}

/* ---------- the check's memory of one page ---------- */

export interface PageMemory {
  /** When the check first read this page with a memory (ISO). The warm-up counts from here. */
  first: string
  /** When the check last read it (ISO). */
  lastRead: string
  /** Line key -> [start of its current unbroken stay, last time seen] (ISO). */
  seen: Record<string, [string, string]>
  /** Lines new at the last read, waiting for the next read to confirm. */
  pendingAdd: Record<string, { line: string; at: string }>
  /** Long-standing lines gone at the last read, waiting for the next read to confirm. */
  pendingRemove: Record<string, { line: string; at: string }>
}

export interface PageStep {
  memory: PageMemory
  added: Array<{ line: string; at: string }>
  removed: Array<{ line: string; at: string }>
}

/**
 * One read of one page. `previous` is what the check kept from the last read (older state
 * files carry only `lines` and `readAt`; those start a memory without reporting anything).
 */
export function stepPage(previous: { lines?: string[]; readAt?: string; memory?: PageMemory } | undefined, lines: string[], now: Date): PageStep {
  const at = now.toISOString()
  const prevLines = previous?.lines ?? []
  const prevMemory = previous?.memory
  const lastRead = prevMemory?.lastRead ?? previous?.readAt ?? ''
  const seen: Record<string, [string, string]> = { ...(prevMemory?.seen ?? {}) }
  if (!prevMemory && lastRead) for (const line of prevLines) seen[lineKey(line)] = [lastRead, lastRead]
  const first = prevMemory?.first ?? at
  const warm = now.getTime() - Date.parse(first) >= WARM_UP_DAYS * DAY_MS

  const current = new Set(lines)
  const added = Object.values(prevMemory?.pendingAdd ?? {}).filter((p) => current.has(p.line))
  const removed = Object.values(prevMemory?.pendingRemove ?? {}).filter((p) => !current.has(p.line))

  const pendingAdd: PageMemory['pendingAdd'] = {}
  const pendingRemove: PageMemory['pendingRemove'] = {}
  if (warm) {
    for (const line of lines) {
      const key = lineKey(line)
      if (!seen[key] && readsLikeNotice(line)) pendingAdd[key] = { line, at }
    }
    for (const line of prevLines) {
      if (current.has(line)) continue
      const stay = seen[lineKey(line)]
      if (stay && now.getTime() - Date.parse(stay[0]) >= REMOVAL_MIN_DAYS * DAY_MS && readsLikeNotice(line)) pendingRemove[lineKey(line)] = { line, at }
    }
  }

  for (const line of lines) {
    const key = lineKey(line)
    const stay = seen[key]
    seen[key] = [stay && stay[1] === lastRead && lastRead ? stay[0] : at, at]
  }
  const keepAfter = now.getTime() - LOG_KEEP_DAYS * DAY_MS
  for (const [key, stay] of Object.entries(seen)) if (Date.parse(stay[1]) < keepAfter) delete seen[key]

  return { memory: { first, lastRead: at, seen, pendingAdd, pendingRemove }, added, removed }
}

/* ---------- the published log ---------- */

export interface PageChange {
  url: string
  label: string
  templeIds: string[]
  added: Array<{ line: string; at: string }>
  removed: Array<{ line: string; at: string }>
}

function uniqueClean(lines: string[], cap: number): string[] {
  const out: string[] = []
  for (const raw of lines) {
    const line = cleanLine(raw)
    if (line && !out.includes(line)) out.push(line)
    if (out.length >= cap) break
  }
  return out
}

/**
 * Add one run's confirmed changes to the log. Returns the new log, how many entries were
 * written, and the pages held back as too busy (they go in the data-check issue instead).
 */
export function recordUpdates(log: OfficialUpdatesLog, changes: PageChange[], now: Date): { log: OfficialUpdatesLog; written: number; busy: string[] } {
  const today = istDay(now)
  const updates = (log.updates ?? []).filter((u) => dayDiff(u.day, today) < LOG_KEEP_DAYS).map((u) => ({ ...u }))
  const busy: string[] = []
  let written = 0
  for (const change of changes) {
    if (!change.added.length && !change.removed.length) continue
    const recentDays = new Set(updates.filter((u) => u.url === change.url && dayDiff(u.day, today) < UPDATE_WINDOW_DAYS).map((u) => u.day))
    const firstAt = [...change.added, ...change.removed].map((c) => c.at).sort()[0]
    const day = istDay(new Date(firstAt))
    if (!recentDays.has(day) && recentDays.size >= BUSY_PAGE_DAYS - 1) {
      busy.push(change.url)
      continue
    }
    const many = change.added.length > MANY_LINES
    const existing = updates.find((u) => u.url === change.url && u.day === day)
    if (existing) {
      existing.added = uniqueClean([...existing.added, ...change.added.map((c) => c.line)], MAX_ADDED)
      existing.removed = uniqueClean([...existing.removed, ...change.removed.map((c) => c.line)], MAX_REMOVED)
      existing.templeIds = [...new Set([...existing.templeIds, ...change.templeIds])]
      if (many) existing.many = true
    } else {
      updates.push({
        day,
        url: change.url,
        label: change.label,
        templeIds: [...change.templeIds],
        added: uniqueClean(change.added.map((c) => c.line), MAX_ADDED),
        removed: uniqueClean(change.removed.map((c) => c.line), MAX_REMOVED),
        ...(many ? { many: true } : {}),
      })
    }
    written++
  }
  updates.sort((a, b) => (a.day === b.day ? a.url.localeCompare(b.url) : b.day.localeCompare(a.day)))
  return { log: { startedOn: log.startedOn ?? today, lastCheck: now.toISOString(), updates }, written, busy }
}

/**
 * Write the file only when it says something new: a change, or the first run of a new IST day
 * (so "last checked" on the site stays within a day without a commit on every run).
 */
export function logNeedsWrite(before: OfficialUpdatesLog, after: OfficialUpdatesLog, now: Date): boolean {
  if (!before.lastCheck || !before.startedOn) return true
  if (JSON.stringify(before.updates) !== JSON.stringify(after.updates)) return true
  return istDay(new Date(before.lastCheck)) !== istDay(now)
}

/* ---------- what the site shows ---------- */

export interface TempleUpdateItem {
  day: string
  url: string
  label: string
  added: string[]
  removed: string[]
  many: boolean
}

export interface TempleUpdates {
  /** starting: no check has written the log yet, or the pages are still warming up. stale: no report for 2 days. */
  state: 'ok' | 'starting' | 'stale'
  items: TempleUpdateItem[]
  /** Most recent change older than the week, within 30 days. */
  lastSeen: string | null
  lastCheck: Date | null
  startedOn: string | null
  pageCount: number
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((v) => typeof v === 'string')
}

function validEntry(value: unknown): value is OfficialUpdate {
  const u = value as OfficialUpdate
  return (
    !!u &&
    typeof u.day === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(u.day) &&
    typeof u.url === 'string' &&
    isStringArray(u.templeIds) &&
    isStringArray(u.added) &&
    isStringArray(u.removed)
  )
}

/** What one temple page shows: this week's changes on its official pages, newest first. */
export function templeUpdates(log: unknown, templeId: string, officialPages: Array<{ url: string; label: string }>, now: Date): TempleUpdates {
  const safe = (log ?? {}) as Partial<OfficialUpdatesLog>
  const labels = new Map(officialPages.map((p) => [p.url, p.label]))
  const today = istDay(now)
  const lastCheckMs = typeof safe.lastCheck === 'string' ? Date.parse(safe.lastCheck) : NaN
  const lastCheck = Number.isFinite(lastCheckMs) ? new Date(lastCheckMs) : null
  const startedOn = typeof safe.startedOn === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(safe.startedOn) ? safe.startedOn : null

  const mine = (Array.isArray(safe.updates) ? safe.updates : [])
    .filter(validEntry)
    .filter((u) => labels.has(u.url) && u.templeIds.includes(templeId))
    .map((u) => ({
      day: u.day,
      url: u.url,
      label: labels.get(u.url) as string,
      added: u.added.map(cleanLine).filter(Boolean).slice(0, MAX_ADDED),
      removed: u.removed.map(cleanLine).filter(Boolean).slice(0, MAX_REMOVED),
      many: u.many === true,
    }))
    .filter((u) => u.added.length || u.removed.length || u.many)
    .sort((a, b) => b.day.localeCompare(a.day))

  const age = (day: string) => dayDiff(day, today)
  const items = mine.filter((u) => age(u.day) >= 0 && age(u.day) < UPDATE_WINDOW_DAYS).slice(0, 6)
  const older = mine.find((u) => age(u.day) >= UPDATE_WINDOW_DAYS && age(u.day) < LOG_KEEP_DAYS)

  let state: TempleUpdates['state'] = 'ok'
  if (!lastCheck || !startedOn) state = 'starting'
  else if (now.getTime() - lastCheck.getTime() > STALE_CHECK_HOURS * 3_600_000) state = 'stale'
  else if (!items.length && dayDiff(startedOn, today) < WARM_UP_DAYS) state = 'starting'

  return { state, items, lastSeen: items.length ? null : (older?.day ?? null), lastCheck, startedOn, pageCount: officialPages.length }
}
