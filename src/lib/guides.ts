import { GUIDE_TOC } from '../data/guides/toc'

/** True when the temple has a full pilgrim guide. */
export function hasGuide(templeId: string): boolean {
  return Boolean(GUIDE_TOC[templeId]?.length)
}
