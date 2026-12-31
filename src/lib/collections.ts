import type { SacredCollection } from '../data/collections'
import type { Journal } from './journal'

/**
 * Progress through a collection, from the darshan journal.
 * Kedarnath and Badrinath share one site entry and one journal stamp, so a stamp cannot say
 * which of the two was visited: shared entries are left out of the count (same rule as the journal).
 */
export function collectionProgress(
  collection: SacredCollection,
  journal: Journal,
): { visited: number; counted: number; onSite: number; total: number; hasShared: boolean } {
  const countable = collection.members.filter((member) => !member.shrine)
  const visited = countable.filter((member) => Boolean(journal[member.templeId])).length
  return {
    visited,
    counted: countable.length,
    onSite: collection.members.length,
    total: collection.total,
    hasShared: countable.length < collection.members.length,
  }
}
