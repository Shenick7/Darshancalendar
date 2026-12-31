import { describe, expect, it } from 'vitest'
import { TEMPLES } from '../src/data/temples'
// @ts-expect-error plain JS Cloudflare worker without type declarations
import { QUOTA_RULES } from '../worker/darshancalendar-push.js'

interface WorkerRule {
  id: string
  templeId: string
  officialUrl: string
  trust: string
  cadence: Record<string, unknown>
}

/** A one-off opening that has already passed can never alert again, so it does not count as drift. */
const passedOneOff = (cadence: Record<string, unknown>) =>
  cadence.kind === 'fixed' &&
  Date.UTC(cadence.year as number, (cadence.month as number) - 1, cadence.day as number, 23, 59) < Date.now()

describe('push worker schedule', () => {
  it('matches every dated rule in the temple dataset, so push alerts never drift from the site', () => {
    const siteRules = TEMPLES.flatMap((temple) =>
      temple.quotas
        .filter((rule) => rule.status === 'expected' && rule.cadence.kind !== 'daily' && rule.cadence.kind !== 'daysAhead')
        .filter((rule) => !passedOneOff(rule.cadence as unknown as Record<string, unknown>))
        .map((rule) => ({ id: rule.id, templeId: temple.id, officialUrl: temple.officialUrl, cadence: rule.cadence })),
    )
    const workerRules = (QUOTA_RULES as WorkerRule[]).filter((rule) => !passedOneOff(rule.cadence)).map((rule) => ({
      id: rule.id,
      templeId: rule.templeId,
      officialUrl: rule.officialUrl,
      cadence: Object.fromEntries(Object.entries(rule.cadence).filter(([key]) => key !== 'forLabel' || rule.cadence.kind === 'fixed')),
    }))
    expect(workerRules).toEqual(siteRules)
  })

  it('labels each alert the way the site labels the date', () => {
    const want: Record<string, string> = {}
    for (const temple of TEMPLES) {
      for (const rule of temple.quotas) {
        if (rule.status !== 'expected') continue
        want[rule.id] = rule.sourceKind === 'news-report' ? 'reported' : rule.sourceKind === 'official-notice' ? 'confirmed' : 'expected'
      }
    }
    for (const rule of (QUOTA_RULES as WorkerRule[]).filter((item) => !passedOneOff(item.cadence))) {
      expect(rule.trust, rule.id).toBe(want[rule.id])
    }
  })
})
