import { describe, expect, it } from 'vitest'
import { SITE_HOST } from '../src/lib/site'
import { TEMPLES } from '../src/data/temples'
import { makeTranslator } from '../src/i18n'
import { buildFamilyChecklist, hasSeniorQuota, memberLabel, type FamilyMember } from '../src/lib/familyChecklist'
import { JYOTIRLINGA_IDS, journalSummary, parseJournal, toggleVisit, visitedInOrder } from '../src/lib/journal'
import { buildJournalCardModel, drawJournalCard } from '../src/lib/journalCard'

const t = makeTranslator('en')
const tirumala = TEMPLES.find((temple) => temple.id === 'tirumala')!
const guruvayur = TEMPLES.find((temple) => temple.id === 'guruvayur')!

const family: FamilyMember[] = [
  { id: 'a', kind: 'man', senior: true, name: 'Appa' },
  { id: 'b', kind: 'woman', senior: false, name: '' },
  { id: 'c', kind: 'girl', senior: true, name: 'Meera' },
]

describe('family checklist', () => {
  it('gives the whole group the temple list and each person their own', () => {
    const list = buildFamilyChecklist(tirumala, family, 'en', t)
    expect(list.common.length).toBeGreaterThan(1)
    expect(list.people).toHaveLength(3)
    expect(list.people[0].label).toBe('Appa · Man · 60 or older')
    expect(list.people[1].label).toBe('Person 2 · Woman')
    // A child is never marked as a senior, even if the box was left ticked.
    expect(list.people[2].label).toBe('Meera · Girl')
  })

  it('uses the temple’s own written dress rule for men and women', () => {
    const list = buildFamilyChecklist(guruvayur, family, 'en', t)
    expect(list.people[0].items.join(' ')).toContain('Plain white or cream dhoti')
    expect(list.people[1].items.join(' ')).toContain('Saree, skirt with blouse, or churidar')
  })

  it('only mentions the senior citizens quota where the temple has one', () => {
    expect(hasSeniorQuota(tirumala)).toBe(true)
    const withQuota = buildFamilyChecklist(tirumala, family, 'en', t).people[0].items.join(' ')
    expect(withQuota).toContain('senior citizens quota')
    const withoutQuota = buildFamilyChecklist(guruvayur, family, 'en', t).people[0].items.join(' ')
    expect(withoutQuota).not.toContain('senior citizens quota')
    expect(withoutQuota).toContain(guruvayur.officialDomain)
  })

  it('tells parents to check the child rule on the temple’s own site', () => {
    const child = buildFamilyChecklist(tirumala, family, 'en', t).people[2].items.join(' ')
    expect(child).toContain(tirumala.officialDomain)
    expect(child).toContain('phone number')
    expect(memberLabel({ id: 'x', kind: 'boy', senior: false, name: '  ' }, 4, t)).toBe('Person 5 · Boy')
  })
})

describe('darshan journal', () => {
  it('keeps only real temples and real dates from storage', () => {
    const raw = JSON.stringify({ tirumala: '2026-11-02', nowhere: '2026-01-01', kashi: 'yesterday', guruvayur: 5 })
    expect(parseJournal(raw, TEMPLES)).toEqual({ tirumala: '2026-11-02' })
    expect(parseJournal('not json', TEMPLES)).toEqual({})
    expect(parseJournal('[1,2]', TEMPLES)).toEqual({})
    expect(parseJournal(null, TEMPLES)).toEqual({})
  })

  it('a tap marks a visit for today, and a second tap takes it off', () => {
    const once = toggleVisit({}, 'somnath', '2026-12-27')
    expect(once).toEqual({ somnath: '2026-12-27' })
    expect(toggleVisit(once, 'somnath', '2026-12-28')).toEqual({})
  })

  it('counts temples and the Jyotirlinga temples that have their own page', () => {
    for (const id of JYOTIRLINGA_IDS) expect(TEMPLES.some((temple) => temple.id === id), id).toBe(true)
    const journal = { somnath: '2026-10-01', kashi: '2026-12-01', tirumala: '2026-11-01' }
    expect(journalSummary(journal, TEMPLES)).toEqual({ visited: 3, total: TEMPLES.length, jyotirlingas: 2, jyotirlingaTotal: 6 })
    expect(visitedInOrder(journal, TEMPLES).map((row) => row.temple.id)).toEqual(['kashi', 'tirumala', 'somnath'])
  })

  it('the share picture names the count, each stamp and the credit', () => {
    const journal = Object.fromEntries(TEMPLES.slice(0, 11).map((temple) => [temple.id, '2026-12-01']))
    const model = buildJournalCardModel(journal, TEMPLES, 'en', t)
    expect(model.count).toBe(`11 of ${TEMPLES.length} temples`)
    expect(model.stamps).toHaveLength(9)
    expect(model.more).toBe('+2 more')
    expect(model.stamps[0].when).toBe('Dec 2026')
    const texts: string[] = []
    const noop = () => undefined
    const ctx = new Proxy(
      {
        fillText: (value: string) => texts.push(value),
        measureText: (value: string) => ({ width: value.length * 15 }),
        createLinearGradient: () => ({ addColorStop: noop }),
      } as Record<string, unknown>,
      { get: (target, key: string) => (key in target ? target[key] : noop), set: () => true },
    ) as unknown as CanvasRenderingContext2D
    drawJournalCard(ctx, model)
    expect(texts).toContain('A Shenick Jain Product')
    expect(texts.some((line) => line.includes(SITE_HOST))).toBe(true)
  })
})
