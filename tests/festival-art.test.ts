import { describe, expect, it } from 'vitest'
import { FESTIVALS, type Festival } from '../src/data/festivals'
import { motifFor } from '../src/lib/festivalMotif'
import { rushAlert } from '../src/lib/festivalRush'

const f = (over: Partial<Festival>): Festival =>
  ({ id: 'x', name: 'X', templeIds: ['kashi'], start: '2027-01-10', trust: 'reported', sourceId: 'bihariji', ...over }) as Festival

describe('festival art', () => {
  it('has a drawing for every listed festival, and the named seasons get their own', () => {
    for (const festival of FESTIVALS) expect(motifFor(festival.id)).toBeTruthy()
    expect(motifFor('makaravilakku')).toBe('jyothi')
    expect(motifFor('mahaShivaratri')).toBe('shivaratri')
    expect(motifFor('holi')).toBe('holi')
    expect(motifFor('somethingNew')).toBe('garland')
  })
})

describe('crowd warnings', () => {
  const now = new Date('2027-01-01T09:00:00+05:30')

  it('warn only for confirmed or press-reported dates, never for holiday-list estimates', () => {
    const list = [f({ id: 'a', trust: 'expected' }), f({ id: 'b', trust: 'reported', start: '2027-01-12' })]
    expect(rushAlert('kashi', now, { list })?.id).toBe('b')
    expect(rushAlert('kashi', now, { list: [f({ trust: 'expected' })] })).toBeNull()
  })

  it('only look ahead 30 days and only at that temple', () => {
    expect(rushAlert('kashi', now, { list: [f({ start: '2027-03-01' })] })).toBeNull()
    expect(rushAlert('mahakal', now, { list: [f({})] })).toBeNull()
  })

  it('keep warning while a multi-day festival is on', () => {
    const list = [f({ start: '2026-12-30', end: '2027-01-03', trust: 'confirmed' })]
    expect(rushAlert('kashi', now, { list })).not.toBeNull()
  })

  it('with today’s data, Banke Bihari is warned for its own Holi dates and Kashi is not warned for Shivaratri', () => {
    expect(rushAlert('srisailam', now)).toBeNull()
    expect(rushAlert('banke-bihari', new Date('2027-03-01T09:00:00+05:30'))?.id).toBe('holi')
    expect(rushAlert('kashi', new Date('2027-02-20T09:00:00+05:30'))).toBeNull()
  })
})
