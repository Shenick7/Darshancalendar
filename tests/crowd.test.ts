import { describe, expect, it } from 'vitest'
import { getTemple } from '../src/data/temples'
import { bestDaysThisMonth, crowdForDay, monthCrowd, upcomingBestDays } from '../src/lib/crowd'
import type { Temple } from '../src/types'

function monthCrowdCalmCount(temple: Temple, year: number, month: number): number {
  return monthCrowd(temple, year, month).filter((day) => day.level === 'calm').length
}

describe('best-day planner & crowd scoping', () => {
  it('omits days that have already passed in the current month', () => {
    const temple = getTemple('tirumala')!
    const days = bestDaysThisMonth(temple, 2027, 1, '2027-01-10')
    expect(days.length).toBeGreaterThan(0)
    expect(days.every((day) => day.date >= '2027-01-10')).toBe(true)
    expect(days.some((day) => day.date < '2027-01-10')).toBe(false)
  })

  it('lists calm days before moderate ones, then shows them in date order', () => {
    const temple = getTemple('tirumala')!
    const days = bestDaysThisMonth(temple, 2027, 4)
    const calmCount = days.filter((day) => day.level === 'calm').length
    const allCalm = monthCrowdCalmCount(temple, 2027, 4)
    // A moderate day only appears when there are fewer than 8 calm days.
    if (days.some((day) => day.level === 'moderate')) expect(calmCount).toBe(allCalm)
    expect(calmCount).toBe(Math.min(8, allCalm))
    expect(days.map((day) => day.date)).toEqual([...days.map((day) => day.date)].sort())
  })

  it('rolls over to next month when no calmer days are left', () => {
    const temple = { ...getTemple('tirumala')!, peakFestivals: [{ name: 'Test window', start: '2026-12-20', end: '2026-12-31', level: 'extreme' as const }] }
    const result = upcomingBestDays(temple, 2026, 12, '2026-12-25')
    expect(result.rolledOver).toBe(true)
    expect(result.year).toBe(2027)
    expect(result.month).toBe(1)
    expect(result.days.length).toBeGreaterThan(0)
  })

  it('labels a festival window by its own name, only inside its dates', () => {
    const temple = { ...getTemple('tirumala')!, peakFestivals: [{ name: 'Vaikunta Dwara Darshanam (20–29 Dec)', start: '2026-12-20', end: '2026-12-29', level: 'extreme' as const }] }
    expect(crowdForDay(temple, 2026, 12, 25).reasons).toContain('Vaikunta Dwara Darshanam (20–29 Dec)')
    expect(crowdForDay(temple, 2026, 12, 19).reasons.join(' ')).not.toContain('Dwara Darshanam')
  })

  it('marks Kedarnath & Badrinath as closed in winter and never recommends closed days as best days', () => {
    const kedar = getTemple('kedarnath-badrinath')!
    const winterDay = crowdForDay(kedar, 2026, 12, 26)
    expect(winterDay.level).toBe('closed')
    expect(bestDaysThisMonth(kedar, 2026, 12, '2026-12-25')).toHaveLength(0)
    const upcoming = upcomingBestDays(kedar, 2026, 12, '2026-12-25')
    expect(upcoming.days).toHaveLength(0)
    // Open season (May–Oct) still works normally.
    expect(crowdForDay(kedar, 2027, 9, 15).level).not.toBe('closed')
  })

  it('keeps Sabarimala Mandala Pooja and Vaikunta Ekadashi scoped to relevant shrines without duplicates', () => {
    const golden = getTemple('golden-temple')!
    const dec27 = crowdForDay(golden, 2026, 12, 27)
    expect(dec27.reasons.join(' ')).not.toContain('Sabarimala')
    expect(dec27.level).toBe('high') // Sunday weekend rush, not extreme Sabarimala festival

    const dec20Golden = crowdForDay(golden, 2026, 12, 20)
    expect(dec20Golden.reasons.join(' ')).not.toContain('Vaikunta')

    const tirumala = getTemple('tirumala')!
    const dec20Ttd = crowdForDay(tirumala, 2026, 12, 20)
    expect(dec20Ttd.level).toBe('extreme')
    const vaikuntaMentions = dec20Ttd.reasons.filter((r) => r.includes('Vaikunta Ekadashi') || r.includes('Mokshada'))
    expect(vaikuntaMentions).toHaveLength(1)
  })

  it('marks New Year Day (1 Jan 2027) as extreme across major shrines', () => {
    const shirdi = getTemple('shirdi')!
    const jan1 = crowdForDay(shirdi, 2027, 1, 1)
    expect(jan1.level).toBe('extreme')
    expect(jan1.reasons).toContain("New Year's Day")
  })
})

describe('Sabarimala season gap (live audit 26 Dec 2026)', () => {
  it('the Makaravilakku season runs from the official reopening (30 Dec) to Makaravilakku (14 Jan)', () => {
    const sabarimala = getTemple('sabarimala')!
    expect(crowdForDay(sabarimala, 2026, 12, 31).level).toBe('extreme')
    expect(crowdForDay(sabarimala, 2027, 1, 14).level).toBe('extreme')
    expect(crowdForDay(sabarimala, 2027, 1, 14).reasons.join(' ')).toContain('Makaravilakku season')
    expect(crowdForDay(sabarimala, 2027, 1, 16).reasons.join(' ')).not.toContain('Makaravilakku season')
  })
})
