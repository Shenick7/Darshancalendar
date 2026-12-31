import { GUIDE_TOC } from '../data/guides/toc'
import { guideSectionTitle, type TempleGuide } from '../data/guides/types'
import type { ReadPart } from './readAloud'

/** True when the temple has a full pilgrim guide. */
export function hasGuide(templeId: string): boolean {
  return Boolean(GUIDE_TOC[templeId]?.length)
}

/** The guide as plain sentences for Read aloud: headings, lines and questions, without source labels. */
export function guideReadParts(guide: TempleGuide): ReadPart[] {
  return guide.sections.map((section) => {
    const title = guideSectionTitle(section.id)
    const lines = [
      `${title}.`,
      ...(section.paras ?? []).map((p) => p.text),
      ...(section.points ?? []).map((p) => p.text),
      ...(section.faq ?? []).flatMap((f) => [f.q, f.a]),
    ]
    return { label: title, text: lines.join(' ') }
  })
}

