import { describe, expect, it } from 'vitest'
import { COLLECTIONS, collectionsFor } from '../src/data/collections'
import { TEMPLES } from '../src/data/temples'
import { collectionProgress } from '../src/lib/collections'

const ids = new Set(TEMPLES.map((temple) => temple.id))

describe('sacred collections', () => {
  it('every member is a temple on the site, with a government source', () => {
    for (const collection of COLLECTIONS) {
      expect(collection.members.length).toBeLessThanOrEqual(collection.total)
      for (const member of collection.members) {
        expect(ids.has(member.templeId), member.templeId).toBe(true)
        expect(member.source.url).toMatch(/^https:\/\/(www\.|static\.)?(incredibleindia\.gov\.in|pib\.gov\.in|mptourism\.com)\//)
        expect(member.source.label.length).toBeGreaterThan(10)
      }
    }
  })

  it('Char Dham is complete on the site; 7 of 12 Jyotirlingas are here', () => {
    const charDham = COLLECTIONS.find((c) => c.id === 'char-dham')!
    expect(charDham.total).toBe(4)
    expect(charDham.members.map((m) => m.templeId).sort()).toEqual(['dwarka', 'jagannath', 'kedarnath-badrinath', 'rameswaram'])
    const jyoti = COLLECTIONS.find((c) => c.id === 'jyotirlinga')!
    expect(jyoti.total).toBe(12)
    expect(jyoti.members).toHaveLength(7)
  })

  it('names which shrine of the shared Kedarnath & Badrinath entry belongs where', () => {
    expect(COLLECTIONS.find((c) => c.id === 'char-dham')!.members.find((m) => m.templeId === 'kedarnath-badrinath')?.shrine).toBe('badrinath')
    expect(COLLECTIONS.find((c) => c.id === 'jyotirlinga')!.members.find((m) => m.templeId === 'kedarnath-badrinath')?.shrine).toBe('kedarnath')
    expect(collectionsFor('rameswaram').map((c) => c.id).sort()).toEqual(['char-dham', 'jyotirlinga'])
    expect(collectionsFor('tirumala')).toEqual([])
  })

  it('counts journal ticks like the journal does', () => {
    const jyoti = COLLECTIONS.find((c) => c.id === 'jyotirlinga')!
    expect(collectionProgress(jyoti, { kashi: '2026-12-01', tirumala: '2026-11-01' })).toMatchObject({ visited: 1, counted: 6, onSite: 7, total: 12, hasShared: true })
    // A stamp on the shared Kedarnath & Badrinath entry cannot say which shrine, so it is not counted.
    expect(collectionProgress(jyoti, { 'kedarnath-badrinath': '2026-10-01' }).visited).toBe(0)
  })
})

import { JYOTIRLINGA_IDS } from '../src/lib/journal'
describe('collections agree with the journal', () => {
  it('counts the same Jyotirlingas as the journal summary', () => {
    const jyoti = COLLECTIONS.find((c) => c.id === 'jyotirlinga')!
    expect(jyoti.members.filter((m) => !m.shrine).map((m) => m.templeId).sort()).toEqual([...JYOTIRLINGA_IDS].sort())
  })
})
