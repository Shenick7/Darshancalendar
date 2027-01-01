/**
 * Official NDMA SACHET CAP alerts from the shared public India Intel Worker.
 * The site never writes its own warning, forecast or prediction: it only shows
 * fields the feed actually returned, matched to a temple's state and district.
 */

import { STATE_ALIASES, TEMPLE_DISTRICTS, templeDistrictFor, type TempleDistrict } from '../data/templeDistricts'

export const SACHET_FEED_URL = 'https://india-intel-worker.darshancalendar.workers.dev/v1/public/sachet'
export const INTEL_STATUS_URL = 'https://india-intel-worker.darshancalendar.workers.dev/v1/status'
export const SACHET_PORTAL_URL = 'https://sachet.ndma.gov.in'
export const SACHET_SOURCE_LABEL = 'NDMA SACHET'

export interface SachetAlert {
  id: string
  event: string | null
  headline: string | null
  description: string | null
  instruction: string | null
  severity: string | null
  area: string | null
  issuedAt: string | null
  expiresAt: string | null
  url: string | null
  searchText: string
}

export interface SachetFeed {
  status: string
  stale: boolean
  fetchedAtUTC: string | null
  fetchedAtIST: string | null
  sourceUpdatedAtUTC: string | null
  sourceUpdatedAtIST: string | null
  alerts: SachetAlert[]
}

export type SachetLoad =
  | { state: 'loading' }
  | { state: 'unavailable' }
  | { state: 'ok'; feed: SachetFeed; readAt: Date }

const SKIP_STATUS = /^(cancel|exercise|system|test|draft)$/i
const SKIP_MSG = /^(cancel|error)$/i

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null
}

function asString(value: unknown): string | null {
  if (typeof value === 'string') {
    const text = value.trim()
    return text ? text : null
  }
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  return null
}

function firstString(record: Record<string, unknown>, keys: string[]): string | null {
  for (const key of keys) {
    const text = asString(record[key])
    if (text) return text
  }
  return null
}

function collectStrings(value: unknown, out: string[], depth = 0): void {
  if (depth > 6 || value == null) return
  if (typeof value === 'string') {
    const text = value.trim()
    if (text) out.push(text)
    return
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    out.push(String(value))
    return
  }
  if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, out, depth + 1)
    return
  }
  const record = asRecord(value)
  if (!record) return
  for (const item of Object.values(record)) collectStrings(item, out, depth + 1)
}

function parseTime(value: string | null): Date | null {
  if (!value) return null
  const ms = Date.parse(value)
  return Number.isNaN(ms) ? null : new Date(ms)
}

function isActiveAlert(record: Record<string, unknown>, now: Date): boolean {
  const status = firstString(record, ['status', 'alertStatus', 'capStatus'])
  if (status && SKIP_STATUS.test(status)) return false
  const msgType = firstString(record, ['msgType', 'messageType', 'msg_type'])
  if (msgType && SKIP_MSG.test(msgType)) return false
  const expires = parseTime(
    firstString(record, ['expires', 'expiresAt', 'expiresUTC', 'expiry', 'validUntil', 'endTime', 'expiresAtUTC']),
  )
  if (expires && expires.getTime() <= now.getTime()) return false
  return true
}

export function parseSachetAlert(raw: unknown, now = new Date()): SachetAlert | null {
  const record = asRecord(raw)
  if (!record) return null
  if (!isActiveAlert(record, now)) return null
  const strings: string[] = []
  collectStrings(record, strings)
  const searchText = strings.join(' \n ')
  if (!searchText.trim()) return null
  const id =
    firstString(record, ['id', 'identifier', 'alertId', 'capId']) ??
    firstString(record, ['url', 'link']) ??
    searchText.slice(0, 80)
  return {
    id,
    event: firstString(record, ['event', 'disasterType', 'disaster_type', 'category', 'type']),
    headline: firstString(record, ['headline', 'title', 'warning', 'warning_message', 'warningMessage', 'message']),
    description: firstString(record, ['description', 'desc']),
    instruction: firstString(record, ['instruction', 'instructions']),
    severity: firstString(record, ['severity', 'severity_color', 'severityColor', 'level']),
    area: firstString(record, ['area', 'areaDesc', 'area_description', 'areaDescription', 'districts', 'place']),
    issuedAt: firstString(record, [
      'sent',
      'issued',
      'issuedAt',
      'effective',
      'onset',
      'sentUTC',
      'issuedAtUTC',
      'timeUTC',
      'sentIST',
      'issuedAtIST',
    ]),
    expiresAt: firstString(record, ['expires', 'expiresAt', 'expiresUTC', 'expiry', 'validUntil', 'endTime', 'expiresAtUTC', 'expiresIST']),
    url: firstString(record, ['url', 'link', 'capUrl', 'xmlUrl']),
    searchText,
  }
}

export function parseSachetFeed(raw: unknown, now = new Date()): SachetFeed | null {
  const record = asRecord(raw)
  if (!record) return null
  const status = asString(record.status) ?? 'ok'
  if (status !== 'ok' && status !== 'stale') return null
  const rows = Array.isArray(record.data) ? record.data : Array.isArray(record.alerts) ? record.alerts : Array.isArray(record.items) ? record.items : null
  if (!rows) return null
  const alerts = rows.map((row) => parseSachetAlert(row, now)).filter((row): row is SachetAlert => Boolean(row))
  return {
    status,
    stale: record.stale === true || status === 'stale',
    fetchedAtUTC: asString(record.fetchedAtUTC),
    fetchedAtIST: asString(record.fetchedAtIST),
    sourceUpdatedAtUTC: asString(record.sourceUpdatedAtUTC),
    sourceUpdatedAtIST: asString(record.sourceUpdatedAtIST),
    alerts,
  }
}

export function parseStatusFeed(raw: unknown): { stale: boolean; status: string } | null {
  const record = asRecord(raw)
  if (!record || !Array.isArray(record.feeds)) return null
  const feed = record.feeds.map(asRecord).find((item) => item && (item.id === 'ndma-sachet' || item.id === 'sachet'))
  if (!feed) return null
  const status = asString(feed.status) ?? ''
  return { stale: feed.stale === true, status }
}

export function normalizePlace(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function hasPhrase(haystack: string, phrase: string): boolean {
  const needle = normalizePlace(phrase)
  if (!needle) return false
  return (` ${haystack} `).includes(` ${needle} `)
}

function stateNeedles(state: string): string[] {
  return STATE_ALIASES[state] ?? [state]
}

export function alertMatchesTemple(alert: SachetAlert, mapping: TempleDistrict): boolean {
  const haystack = normalizePlace(alert.searchText)
  if (!haystack) return false
  const districtHit = [...mapping.districts, ...mapping.aliases].some((name) => hasPhrase(haystack, name))
  if (districtHit) return true
  const stateHit = stateNeedles(mapping.state).some((name) => hasPhrase(haystack, name))
  if (!stateHit) return false
  // A district list that does not name this temple's district is not a match.
  if (/\bdistricts?\b/.test(haystack)) return false
  return true
}

export function alertsForTemple(alerts: SachetAlert[], templeId: string): SachetAlert[] {
  const mapping = templeDistrictFor(templeId)
  if (!mapping) return []
  return alerts.filter((alert) => alertMatchesTemple(alert, mapping))
}

export function templesWithAlerts(alerts: SachetAlert[]): Array<{ templeId: string; alerts: SachetAlert[] }> {
  return TEMPLE_DISTRICTS.map((mapping) => ({
    templeId: mapping.templeId,
    alerts: alerts.filter((alert) => alertMatchesTemple(alert, mapping)),
  })).filter((entry) => entry.alerts.length > 0)
}

export function formatAlertTime(value: string | null, localeTag = 'en-IN'): string | null {
  if (!value) return null
  const parsed = parseTime(value)
  if (!parsed) {
    // Already a human IST stamp from the worker, such as "02 Jan 2027, 01:30 IST".
    return /ist/i.test(value) ? value : null
  }
  const stamp = new Intl.DateTimeFormat(localeTag, {
    numberingSystem: 'latn',
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hourCycle: 'h12',
  }).format(parsed)
  return `${stamp} IST`
}

export async function fetchSachet(signal?: AbortSignal, now = new Date()): Promise<SachetLoad> {
  try {
    const [sachetResponse, statusResponse] = await Promise.all([
      fetch(SACHET_FEED_URL, { signal, headers: { Accept: 'application/json' } }),
      fetch(INTEL_STATUS_URL, { signal, headers: { Accept: 'application/json' } }).catch(() => null),
    ])
    if (!sachetResponse.ok) return { state: 'unavailable' }
    const feed = parseSachetFeed(await sachetResponse.json(), now)
    if (!feed) return { state: 'unavailable' }
    if (statusResponse?.ok) {
      const status = parseStatusFeed(await statusResponse.json())
      if (status && status.status && status.status !== 'ok' && status.status !== 'stale') return { state: 'unavailable' }
      if (status?.stale) feed.stale = true
    }
    return { state: 'ok', feed, readAt: now }
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    return { state: 'unavailable' }
  }
}
