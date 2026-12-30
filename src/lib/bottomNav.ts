import type { DictKey } from '../i18n/en'

/**
 * Phone tab bar: five big targets that jump to the main parts of the home page and show
 * which part you are reading. Plain links to anchors, so it works without JavaScript too.
 */
export interface BottomNavItem {
  id: string
  /** Element id the tab jumps to. `main` means the top of the page. */
  target: string
  label: DictKey
  icon: 'home' | 'dates' | 'festivals' | 'plan' | 'temples'
}

export const BOTTOM_NAV_ITEMS: BottomNavItem[] = [
  { id: 'home', target: 'main', label: 'tabHome', icon: 'home' },
  { id: 'dates', target: 'calendar', label: 'tabDates', icon: 'dates' },
  { id: 'festivals', target: 'festivals', label: 'tabFestivals', icon: 'festivals' },
  { id: 'plan', target: 'pilgrimage', label: 'tabPlan', icon: 'plan' },
  { id: 'temples', target: 'temples', label: 'tabTemples', icon: 'temples' },
]

/**
 * Which tab matches the reader's place on the page: the last section whose top has
 * scrolled above the given line (a share of the viewport height). Before any, Home.
 */
export function activeTab(tops: Array<{ id: string; top: number | null }>, line: number): string {
  let current = BOTTOM_NAV_ITEMS[0].id
  for (const item of tops) {
    if (item.top !== null && item.top <= line) current = item.id
  }
  return current
}
