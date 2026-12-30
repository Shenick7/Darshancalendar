import { describe, expect, it } from 'vitest'
import { TEMPLES, getTemple } from '../src/data/temples'
import { RECENT_MAX, myTempleDigests, pushRecent, readIdList, templeDigest } from '../src/lib/myTemples'

const ids = TEMPLES.map((temple) => temple.id)
const NOW = new Date('2026-12-31T00:00:00+05:30')

describe('My temples storage', () => {
  it('keeps only known temple ids, once each, and survives bad data', () => {
    expect(readIdList(JSON.stringify(['tirumala', 'nope', 'tirumala', 3, 'kashi']), ids)).toEqual(['tirumala', 'kashi'])
    expect(readIdList('{oops', ids)).toEqual([])
    expect(readIdList(JSON.stringify({ a: 1 }), ids)).toEqual([])
    expect(readIdList(null, ids)).toEqual([])
  })

  it('puts the newest opened temple first, without repeats, up to the limit', () => {
    let list: string[] = []
    for (const id of ['tirumala', 'kashi', 'shirdi', 'tirumala', 'guruvayur', 'somnath']) list = pushRecent(list, id)
    expect(list).toEqual(['somnath', 'guruvayur', 'tirumala', 'shirdi'])
    expect(list.length).toBe(RECENT_MAX)
  })
})

describe('What is next at a saved temple', () => {
  it('Tirumala has a dated opening with its source kind', () => {
    const digest = templeDigest(getTemple('tirumala')!, NOW)
    expect(digest.nextQuota?.kind).toBe('expected-quota')
    expect(digest.nextQuota!.opensAt.getTime()).toBeGreaterThan(NOW.getTime())
    expect(digest.nextQuota!.sourceKind).toBeTruthy()
  })

  it('never shows a festival that has ended or one more than 60 days away', () => {
    for (const temple of TEMPLES) {
      const { festival } = templeDigest(temple, NOW)
      if (!festival) continue
      const end = festival.end ?? festival.start
      expect(end >= '2026-12-31').toBe(true)
      expect(festival.start <= '2027-03-01').toBe(true)
      expect(festival.templeIds).toContain(temple.id)
    }
  })

  it('only warns about crowds on confirmed or reported dates', () => {
    for (const temple of TEMPLES) {
      const { rush } = templeDigest(temple, NOW)
      if (rush) expect(['confirmed', 'reported']).toContain(rush.trust)
    }
  })

  it('keeps the order the visitor saved and skips unknown ids', () => {
    const list = myTempleDigests(TEMPLES, ['kashi', 'gone', 'tirumala'], NOW)
    expect(list.map((digest) => digest.temple.id)).toEqual(['kashi', 'tirumala'])
  })
})
