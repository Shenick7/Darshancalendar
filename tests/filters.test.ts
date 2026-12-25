import { describe, expect, it } from 'vitest'
import { TEMPLES } from '../src/data/temples'
import { filterTemples } from '../src/lib/filters'

describe('search and region filters', () => {
  it('finds Tirumala by name, city and domain', () => {
    expect(filterTemples(TEMPLES, 'tirumala', 'All').map((temple) => temple.id)).toEqual(['tirumala'])
    expect(filterTemples(TEMPLES, 'ttdevasthanams', 'All')[0]?.id).toBe('tirumala')
    expect(filterTemples(TEMPLES, 'Varanasi', 'All')[0]?.id).toBe('kashi')
  })

  it('filters by region and combines with search', () => {
    const south = filterTemples(TEMPLES, '', 'South')
    expect(south.length).toBeGreaterThan(4)
    expect(south.every((temple) => temple.region === 'South')).toBe(true)
    expect(filterTemples(TEMPLES, 'kedar', 'Himalaya')[0]?.id).toBe('kedarnath-badrinath')
    expect(filterTemples(TEMPLES, 'kedar', 'South')).toHaveLength(0)
    expect(filterTemples(TEMPLES, 'no-such-temple', 'All')).toHaveLength(0)
  })
})
