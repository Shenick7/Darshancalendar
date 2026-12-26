import { describe, expect, it } from 'vitest'
import { getTemple } from '../src/data/temples'
import { istWallTimeToUtc } from '../src/lib/ist'
import {
  RELEASE_CHECKLIST,
  checklistKey,
  currentRelease,
  formatClockCountdown,
  inReleaseWindow,
  readChecklist,
  releasePhase,
  releaseWording,
  toggleChecklist,
} from '../src/lib/morning'
import { upcomingForTemple } from '../src/lib/quota'

const ttd = getTemple('tirumala')!

describe('release-day mode', () => {
  it('opens from 24 hours before an opening until 2 hours after', () => {
    // SED for April 2027 opens 24 Jan 2027, 10:00 AM IST.
    const before = istWallTimeToUtc(2027, 1, 23, 9, 0)
    const sed = upcomingForTemple(ttd, before).find((item) => item.ruleId === 'ttd-sed')!
    expect(inReleaseWindow(sed, before)).toBe(false)
    expect(inReleaseWindow(sed, istWallTimeToUtc(2027, 1, 23, 10, 0))).toBe(true)
    expect(inReleaseWindow(sed, istWallTimeToUtc(2027, 1, 24, 11, 59))).toBe(true)
    expect(inReleaseWindow(sed, istWallTimeToUtc(2027, 1, 24, 12, 1))).toBe(false)
  })

  it('picks the soonest opening in its window', () => {
    // On 23 Jan at 8 AM IST, Angapradakshinam (10 AM), SRIVANI (11 AM) and seniors (3 PM) are all within 24 hours.
    const now = istWallTimeToUtc(2027, 1, 23, 8, 0)
    const release = currentRelease(upcomingForTemple(ttd, now), now)
    expect(release?.ruleId).toBe('ttd-anga')
  })

  it('formats a ticking clock and names the phase', () => {
    expect(formatClockCountdown(3 * 3600_000 + 5 * 60_000 + 9_000)).toBe('03:05:09')
    expect(formatClockCountdown(26 * 3600_000)).toBe('1d 02:00:00')
    expect(formatClockCountdown(-5)).toBe('00:00:00')
    expect(releasePhase(2 * 3600_000)).toBe('early')
    expect(releasePhase(30 * 60_000)).toBe('final-hour')
    expect(releasePhase(0)).toBe('open')
  })

  it('keeps one checklist per opening and ignores unknown saved items', () => {
    const now = istWallTimeToUtc(2027, 1, 23, 8, 0)
    const sed = upcomingForTemple(ttd, now).find((item) => item.ruleId === 'ttd-sed')!
    expect(checklistKey(sed)).toBe('darshanslot:release-checklist:ttd-sed:2027-01-24')
    const store = { getItem: () => JSON.stringify(['login', 'nonsense', 'payment']) }
    expect(readChecklist('k', store)).toEqual(['login', 'payment'])
    expect(readChecklist('k', { getItem: () => '{bad json' })).toEqual([])
    expect(toggleChecklist(['login'], 'login')).toEqual([])
    expect(toggleChecklist([], 'phone')).toEqual(['phone'])
    expect(RELEASE_CHECKLIST.length).toBeGreaterThanOrEqual(5)
  })
})

describe('releaseWording', () => {
  it('matches the calendar badge for a press report', () => {
    const w = releaseWording({ sourceKind: 'news-report' })
    expect(w.label).toBe('Reported')
    expect(w.timeWord).toBe('reported for')
    expect(w.basis).toMatch(/reported by the press/)
    expect(w.basis).not.toMatch(/expected/i)
  })
  it('says confirmed only for an official notice', () => {
    expect(releaseWording({ sourceKind: 'official-notice' }).label).toBe('Confirmed')
  })
  it('falls back to expected for a pattern-based date', () => {
    expect(releaseWording({}).label).toBe('Expected')
  })
})
