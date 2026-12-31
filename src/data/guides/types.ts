import type { SourceRef } from '../devotee'

/**
 * A temple's pilgrim guide. Written in our own words, and every item rests on an
 * official page: the temple, its trust or board, its booking portal, or a government site.
 * News reports, blogs and our own estimates are not used here (tests enforce it).
 */
export type GuideSectionId =
  | 'know'
  | 'why'
  | 'inside'
  | 'day'
  | 'darshan'
  | 'yatra'
  | 'rules'
  | 'reach'
  | 'stay'
  | 'when'
  | 'access'
  | 'nearby'
  | 'tips'
  | 'faq'

/** One sentence or short paragraph. src = indices into the section's sources. */
export interface GuideItem {
  text: string
  src: number[]
}

export interface GuideFaq {
  q: string
  a: string
  src: number[]
}

export interface GuideSection {
  id: GuideSectionId
  paras?: GuideItem[]
  points?: GuideItem[]
  faq?: GuideFaq[]
  /**
   * Official pages only: kind is 'temple' or 'government'. 'listed' is allowed only for a tirth
   * whose own-looking site we could not confirm (domainUnconfirmed), and only for that site.
   */
  sources: SourceRef[]
}

export interface TempleGuide {
  templeId: string
  /** ISO date the official pages were last read for this guide. */
  checkedOn: string
  sections: GuideSection[]
}

/** Section order on the page, with the heading a pilgrim sees. */
export const GUIDE_SECTIONS: ReadonlyArray<{ id: GuideSectionId; title: string }> = [
  { id: 'know', title: 'Good to know first' },
  { id: 'why', title: 'Why pilgrims come' },
  { id: 'inside', title: 'What you will see' },
  { id: 'day', title: 'Daily timings and rituals' },
  { id: 'darshan', title: 'How darshan works' },
  { id: 'yatra', title: 'The climb and yatra route' },
  { id: 'rules', title: 'Dress and temple rules' },
  { id: 'reach', title: 'Getting there' },
  { id: 'stay', title: 'Where to stay and eat' },
  { id: 'when', title: 'When to go' },
  { id: 'access', title: 'Seniors, wheelchairs and children' },
  { id: 'nearby', title: 'Sacred places nearby' },
  { id: 'tips', title: 'First-timer tips' },
  { id: 'faq', title: 'Questions pilgrims ask' },
]

export function guideSectionTitle(id: GuideSectionId): string {
  return GUIDE_SECTIONS.find((s) => s.id === id)?.title ?? id
}
