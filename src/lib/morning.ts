import type { SourceKind } from '../types'
import { trustFromSourceKind } from './trust'
import type { UpcomingQuota } from '../types'

const HOUR_MS = 60 * 60 * 1000

/** Release-day mode is offered from 24 hours before an opening until 2 hours after it. */
export const RELEASE_WINDOW_BEFORE_MS = 24 * HOUR_MS
export const RELEASE_WINDOW_AFTER_MS = 2 * HOUR_MS

export function inReleaseWindow(quota: UpcomingQuota, now: Date): boolean {
  if (quota.kind !== 'expected-quota') return false
  const msLeft = quota.opensAt.getTime() - now.getTime()
  return msLeft <= RELEASE_WINDOW_BEFORE_MS && msLeft >= -RELEASE_WINDOW_AFTER_MS
}

/** The soonest opening that is within its release window, if any. */
export function currentRelease(quotas: UpcomingQuota[], now: Date): UpcomingQuota | undefined {
  return quotas
    .filter((quota) => inReleaseWindow(quota, now))
    .sort((a, b) => a.opensAt.getTime() - b.opensAt.getTime())[0]
}

/** A clock-style countdown, 05:09:03, or 2d 05:09:03 when more than a day is left. */
export function formatClockCountdown(msLeft: number): string {
  if (msLeft <= 0) return '00:00:00'
  const totalSeconds = Math.ceil(msLeft / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const clock = [hours, minutes, seconds].map((part) => String(part).padStart(2, '0')).join(':')
  return days > 0 ? `${days}d ${clock}` : clock
}

export type ReleasePhase = 'early' | 'final-hour' | 'open'

export function releasePhase(msLeft: number): ReleasePhase {
  if (msLeft <= 0) return 'open'
  if (msLeft <= HOUR_MS) return 'final-hour'
  return 'early'
}

export interface ChecklistItem {
  id: string
  label: string
}

/** Things to have ready before a quota opens. Kept general so it fits every trust. */
export const RELEASE_CHECKLIST: ChecklistItem[] = [
  { id: 'login', label: 'Signed in on the official site or app, with the mobile number you registered' },
  { id: 'pilgrims', label: 'Name, age and photo ID number written down for every pilgrim' },
  { id: 'dates', label: 'First-choice date plus two backup dates picked' },
  { id: 'payment', label: 'UPI or card ready on the same phone' },
  { id: 'phone', label: 'Phone charged and on your fastest network' },
  { id: 'official', label: 'Address bar shows the official site, not a lookalike' },
]

export function checklistKey(quota: Pick<UpcomingQuota, 'ruleId' | 'opensAt'>): string {
  return `darshanslot:release-checklist:${quota.ruleId}:${quota.opensAt.toISOString().slice(0, 10)}`
}

export function readChecklist(key: string, storage: Pick<Storage, 'getItem'> | undefined): string[] {
  try {
    const raw = storage?.getItem(key)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((id): id is string => RELEASE_CHECKLIST.some((item) => item.id === id)) : []
  } catch {
    return []
  }
}

export function toggleChecklist(done: string[], id: string): string[] {
  return done.includes(id) ? done.filter((item) => item !== id) : [...done, id]
}

export interface ReleaseWording {
  /** Starts a sentence before the time: "Expected at 10:00 am IST". */
  lead: string
  /** Lower-case form inside a sentence: "expected Sat, 26 Dec…". */
  inline: string
  /** Says what the time rests on, for the release-day note. */
  basis: string
}

/** Words for a release time that match its trust label, so a press report is never called Expected or Confirmed. */
export function releaseWording(sourceKind: SourceKind | undefined): ReleaseWording {
  const trust = trustFromSourceKind(sourceKind)
  if (trust.kind === 'confirmed') {
    return { lead: 'Opens', inline: 'opens', basis: 'This time comes from the trust’s official notice' }
  }
  if (trust.kind === 'reported') {
    return { lead: 'Reported', inline: 'reported', basis: 'This time was reported by the press, not announced by the trust' }
  }
  return { lead: 'Expected', inline: 'expected', basis: 'This time is expected, not an official announcement' }
}
