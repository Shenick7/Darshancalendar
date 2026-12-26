import type { UpcomingQuota } from '../types'
import { trustFromSourceKind } from './trust'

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
  /** Short label that matches the calendar's trust badge: Confirmed, Reported or Expected. */
  label: string
  /** Lower-case word for "{word} for 10:00 am IST" lines. */
  timeWord: string
  /** What to say once the time has passed. */
  openNow: string
  /** One sentence on where the time comes from, before the source in brackets. */
  basis: string
}

/** Words for the release banner and release-day mode, kept in step with the calendar's trust badges. */
export function releaseWording(quota: Pick<UpcomingQuota, 'sourceKind'>): ReleaseWording {
  const kind = trustFromSourceKind(quota.sourceKind).kind
  if (kind === 'confirmed') {
    return {
      label: 'Confirmed',
      timeWord: 'opens',
      openNow: 'Should be open now. Check the official site.',
      basis: 'The trust has announced this time',
    }
  }
  if (kind === 'reported') {
    return {
      label: 'Reported',
      timeWord: 'reported for',
      openNow: 'Reported to open about now. Check the official site.',
      basis: 'This time was reported by the press and is not yet confirmed on the official site',
    }
  }
  return {
    label: 'Expected',
    timeWord: 'expected at',
    openNow: 'Expected to be open now. Check the official site.',
    basis: 'This time is expected from past notices, not an official announcement',
  }
}
