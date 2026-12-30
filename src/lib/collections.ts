import type { SacredCollection } from '../data/collections'
import type { Journal } from './journal'

/** How many of the collection's shrines on this site the visitor has marked in their journal. */
export function collectionProgress(collection: SacredCollection, journal: Journal): { visited: number; onSite: number; total: number } {
  const onSite = collection.members.length
  const visited = collection.members.filter((member) => Boolean(journal[member.templeId])).length
  return { visited, onSite, total: collection.total }
}
