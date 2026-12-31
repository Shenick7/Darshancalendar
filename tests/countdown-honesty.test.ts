import { describe, expect, it } from 'vitest'
import { countdownAllowed } from '../src/lib/trust'
import { shareText } from '../src/lib/share'
import { getTemple } from '../src/data/temples'
import { upcomingForTemple } from '../src/lib/quota'
import { istWallTimeToUtc } from '../src/lib/ist'

describe('countdowns only for dates the trust has published', () => {
  it('allows a timer only for an official notice', () => {
    expect(countdownAllowed('official-notice')).toBe(true)
    expect(countdownAllowed('past-official-notices')).toBe(false)
    expect(countdownAllowed('news-report')).toBe(false)
    expect(countdownAllowed(undefined)).toBe(false)
    expect(countdownAllowed('official-notice', 'check')).toBe(false)
  })

  it('share text says the date is not confirmed instead of counting down', () => {
    const tirumala = getTemple('tirumala')!
    const now = istWallTimeToUtc(2026, 12, 31, 11, 0)
    const next = upcomingForTemple(tirumala, now).find((q) => q.sourceKind !== 'official-notice')!
    const text = shareText(tirumala, next, now)
    expect(text).toContain('not yet confirmed by the trust')
    expect(text).not.toMatch(/in \d+ days/)
  })
})
