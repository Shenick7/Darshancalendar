import type { SourceRef } from '../devotee'

/**
 * A temple's family visit sheet: help for seniors, wheelchair users, children and
 * food, at a glance. Written in our own words; every line rests on an official page
 * (the temple, its trust or board, its booking portal, or a government page).
 * News reports, blogs and our own estimates are never used (tests enforce it).
 * A topic with no lines means no official page we read publishes it, and the site
 * says "not published" rather than guessing.
 */
export type FamilyTopicId = 'seniors' | 'mobility' | 'children' | 'food' | 'medical' | 'cloakroom' | 'footwear' | 'water'

/** Topic order on the page. */
export const FAMILY_TOPICS: readonly FamilyTopicId[] = ['seniors', 'mobility', 'children', 'food', 'medical', 'cloakroom', 'footwear', 'water']

/** One short line. src = indices into the sheet's sources. */
export interface FamilyLine {
  text: string
  src: number[]
}

export interface FamilySheet {
  templeId: string
  /** ISO date the official pages were last read for this sheet. */
  checkedOn: string
  topics: Record<FamilyTopicId, FamilyLine[]>
  /** Official pages only: kind is 'temple' or 'government'. */
  sources: SourceRef[]
}

/** Dictionary key for each topic's heading (src/i18n/en.ts). */
export const FAMILY_TOPIC_KEYS = {
  seniors: 'familyTopicSeniors',
  mobility: 'familyTopicMobility',
  children: 'familyTopicChildren',
  food: 'familyTopicFood',
  medical: 'familyTopicMedical',
  cloakroom: 'familyTopicCloakroom',
  footwear: 'familyTopicFootwear',
  water: 'familyTopicWater',
} as const satisfies Record<FamilyTopicId, string>

/** How many of the 8 topics have at least one official line. */
export function publishedTopicCount(sheet: FamilySheet): number {
  return FAMILY_TOPICS.filter((id) => sheet.topics[id]?.length).length
}
