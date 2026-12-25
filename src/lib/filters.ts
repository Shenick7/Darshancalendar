import type { Region, Temple } from '../types'

export const REGIONS: Array<Region | 'All'> = [
  'All',
  'South',
  'North',
  'West',
  'East',
  'Central',
  'Himalaya',
  'Northeast',
]

export function filterTemples(
  temples: Temple[],
  query: string,
  region: Region | 'All',
): Temple[] {
  const needle = query.trim().toLowerCase()
  return temples.filter((temple) => {
    if (region !== 'All' && temple.region !== region) return false
    if (!needle) return true
    const haystack = [
      temple.name,
      temple.shortName,
      temple.deity,
      temple.city,
      temple.state,
      temple.region,
      temple.officialDomain,
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(needle)
  })
}
