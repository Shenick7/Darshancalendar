import type { UpcomingQuota } from '../types'

/** Things to have ready before a quota opens. Ticks stay on this phone only. */
export const READY_ITEMS = ['account', 'ids', 'pay', 'phone', 'agents'] as const
export type ReadyItem = (typeof READY_ITEMS)[number]

/** The five booking steps, described in words only (no copies of any temple site). */
export const PRACTICE_STEPS = 5
/** Seconds in the pretend countdown before the steps start. */
export const PRACTICE_COUNTDOWN = 5

export const readyKey = (templeId: string) => `rehearsal-ready:${templeId}`

export function parseReady(raw: string | null | undefined): ReadyItem[] {
  if (!raw) return []
  try {
    const value: unknown = JSON.parse(raw)
    if (!Array.isArray(value)) return []
    return READY_ITEMS.filter((item) => value.includes(item))
  } catch {
    return []
  }
}

export function toggleReady(current: ReadyItem[], item: ReadyItem): ReadyItem[] {
  return current.includes(item) ? current.filter((x) => x !== item) : READY_ITEMS.filter((x) => x === item || current.includes(x))
}

/** Dated openings only: a daily check has no single opening worth rehearsing for. */
export function rehearsalQuotas(quotas: UpcomingQuota[]): UpcomingQuota[] {
  return quotas.filter((quota) => quota.kind === 'expected-quota')
}

export function pickQuota(quotas: UpcomingQuota[], ruleId: string): UpcomingQuota | undefined {
  return quotas.find((quota) => quota.ruleId === ruleId) ?? quotas[0]
}

/** Whole seconds between two clock readings, at least 1. */
export function practiceSeconds(startedAt: number, endedAt: number): number {
  return Math.max(1, Math.round((endedAt - startedAt) / 1000))
}
