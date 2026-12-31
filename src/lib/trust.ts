import { DATA_LAST_REVIEWED } from '../data/temples'
import type { QuotaRule, SourceKind, Temple } from '../types'
import { monthName, parseIsoDate } from './ist'

/** The date the whole dataset was last reviewed against official sources. */
export const DATASET_REVIEWED_ON = DATA_LAST_REVIEWED

export type TrustKind = 'confirmed' | 'expected' | 'reported' | 'awaiting'

export interface TrustLabel {
  kind: TrustKind
  /** Short label, always shown as text next to an icon so status never relies on colour. */
  label: string
  /** Plain-language explanation for screen readers and tooltips. */
  explain: string
  icon: string
}

const LABELS: Record<TrustKind, Omit<TrustLabel, 'kind'>> = {
  confirmed: {
    label: 'Officially confirmed',
    explain: 'The temple authority has published this date and time.',
    icon: '✓',
  },
  expected: {
    label: 'Expected, not confirmed',
    explain: 'Projected from the trust’s most recent official notices. The trust confirms each month.',
    icon: '◷',
  },
  reported: {
    label: 'Reported',
    explain: 'Reported by the press. Not yet confirmed on the official portal.',
    icon: '!',
  },
  awaiting: {
    label: 'Announcement pending',
    explain: 'No dated release we can stand behind. Check the official portal.',
    icon: '…',
  },
}

export function trustFromSourceKind(sourceKind: SourceKind | undefined, status: QuotaRule['status'] = 'expected'): TrustLabel {
  if (status === 'check') return { kind: 'awaiting', ...LABELS.awaiting }
  if (sourceKind === 'official-notice') return { kind: 'confirmed', ...LABELS.confirmed }
  if (sourceKind === 'news-report') return { kind: 'reported', ...LABELS.reported }
  return { kind: 'expected', ...LABELS.expected }
}

/**
 * A countdown only when the trust itself has published the date and time.
 * Projected, reported and pending dates show the date with their label, never a timer.
 */
export function countdownAllowed(sourceKind: SourceKind | undefined, status: QuotaRule['status'] = 'expected'): boolean {
  return status === 'expected' && sourceKind === 'official-notice'
}

export function quotaTrust(rule: Pick<QuotaRule, 'status' | 'sourceKind'>): TrustLabel {
  return trustFromSourceKind(rule.sourceKind, rule.status)
}

export type ReleaseState = 'upcoming' | 'soon' | 'opened' | 'past'

const HOUR = 60 * 60 * 1000

/**
 * upcoming: more than 48 hours away. soon: within 48 hours.
 * opened: opened in the last 24 hours (slots may already be gone). past: older than that.
 */
export function releaseState(opensAt: Date, now: Date): ReleaseState {
  const diff = opensAt.getTime() - now.getTime()
  if (diff > 48 * HOUR) return 'upcoming'
  if (diff > 0) return 'soon'
  if (diff > -24 * HOUR) return 'opened'
  return 'past'
}

export const RELEASE_STATE_LABEL: Record<ReleaseState, string> = {
  upcoming: 'Upcoming',
  soon: 'Within 48h',
  opened: 'Opened · check portal for slots left',
  past: 'Closed',
}

export function formatReviewedOn(iso: string): string {
  const { year, month, day } = parseIsoDate(iso)
  return `${day} ${monthName(month).slice(0, 3)} ${year}`
}

export function templeReviewedOn(temple: Pick<Temple, 'reviewedOn'>): string {
  return temple.reviewedOn ?? DATASET_REVIEWED_ON
}
