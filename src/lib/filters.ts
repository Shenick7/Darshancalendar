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

/** Lower-case, drop accents and punctuation, collapse spaces. */
export function normalizeSearch(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}.]+/gu, ' ')
    .trim()
}

function searchText(temple: Temple): string {
  return normalizeSearch(
    [
      temple.name,
      temple.shortName,
      temple.deity,
      temple.city,
      temple.state,
      temple.region,
      temple.officialDomain,
      ...(temple.aliases ?? []),
    ].join(' '),
  )
}

export function filterTemples(
  temples: Temple[],
  query: string,
  region: Region | 'All',
): Temple[] {
  const needle = normalizeSearch(query)
  const squashedNeedle = needle.replace(/ /g, '')
  return temples.filter((temple) => {
    if (region !== 'All' && temple.region !== region) return false
    if (!needle) return true
    const haystack = searchText(temple)
    // "khatu shyam" should also find "khatushyam", and the other way round.
    return haystack.includes(needle) || haystack.replace(/ /g, '').includes(squashedNeedle)
  })
}
