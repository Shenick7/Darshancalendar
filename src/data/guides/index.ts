import type { TempleGuide } from './types'
import { tirumalaGuide } from './tirumala.ts'
import { kashiGuide } from './kashi.ts'
import { vaishnoDeviGuide } from './vaishno-devi.ts'
import { shirdiGuide } from './shirdi.ts'
import { goldenTempleGuide } from './golden-temple.ts'
import { ayodhyaGuide } from './ayodhya.ts'
import { mahakalGuide } from './mahakal.ts'
import { sabarimalaGuide } from './sabarimala.ts'
import { somnathGuide } from './somnath.ts'
import { jagannathGuide } from './jagannath.ts'
import { siddhivinayakGuide } from './siddhivinayak.ts'

/**
 * All pilgrim guides. Used by the static guide pages (scripts/prerender.mjs) and tests.
 * The app itself imports only ./toc.ts, so guide text never enters the JS bundle.
 */
export const GUIDES: TempleGuide[] = [tirumalaGuide, kashiGuide, vaishnoDeviGuide, shirdiGuide, goldenTempleGuide, ayodhyaGuide, mahakalGuide, sabarimalaGuide, somnathGuide, jagannathGuide, siddhivinayakGuide]

export function guideFor(templeId: string): TempleGuide | undefined {
  return GUIDES.find((g) => g.templeId === templeId)
}
