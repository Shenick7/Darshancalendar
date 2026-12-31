import { TEMPLES } from '../data/temples'
import type { Temple } from '../types'

export function jainTirthCount(): number {
  return TEMPLES.filter((temple) => temple.tradition === 'jain').length
}

/** Explore opens on the Jain tirths when the address asks for it (#/explore?f=jain). */
export function initialFinderFilter(): 'all' | 'jain' {
  try {
    return /[?&]f=jain\b/.test(window.location.hash) ? 'jain' : 'all'
  } catch {
    return 'all'
  }
}

/** Tirths grouped by state, in list order. */
export function groupByState(temples: Temple[]): Array<{ state: string; temples: Temple[] }> {
  const groups: Array<{ state: string; temples: Temple[] }> = []
  for (const temple of temples) {
    const group = groups.find((g) => g.state === temple.state)
    if (group) group.temples.push(temple)
    else groups.push({ state: temple.state, temples: [temple] })
  }
  return groups
}
