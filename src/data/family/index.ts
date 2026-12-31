import type { FamilySheet } from './types'
import { amarnathFamily } from './amarnath.ts'
import { ayodhyaFamily } from './ayodhya.ts'
import { bankeBihariFamily } from './banke-bihari.ts'
import { dwarkaFamily } from './dwarka.ts'
import { goldenTempleFamily } from './golden-temple.ts'
import { guruvayurFamily } from './guruvayur.ts'
import { jagannathFamily } from './jagannath.ts'
import { kamakhyaFamily } from './kamakhya.ts'
import { kashiFamily } from './kashi.ts'
import { kedarnathBadrinathFamily } from './kedarnath-badrinath.ts'
import { khatuShyamFamily } from './khatu-shyam.ts'
import { mahakalFamily } from './mahakal.ts'
import { meenakshiFamily } from './meenakshi.ts'
import { omkareshwarFamily } from './omkareshwar.ts'
import { padmanabhaswamyFamily } from './padmanabhaswamy.ts'
import { rameswaramFamily } from './rameswaram.ts'
import { sabarimalaFamily } from './sabarimala.ts'
import { shirdiFamily } from './shirdi.ts'
import { siddhivinayakFamily } from './siddhivinayak.ts'
import { somnathFamily } from './somnath.ts'
import { srisailamFamily } from './srisailam.ts'
import { tirumalaFamily } from './tirumala.ts'
import { vaishnoDeviFamily } from './vaishno-devi.ts'

/**
 * All family visit sheets. Used by the static temple pages (scripts/prerender.mjs) and tests.
 * The app loads one sheet at a time (src/components/FamilySheet.tsx), so this list never
 * enters the main JS bundle.
 */
export const FAMILY_SHEETS: FamilySheet[] = [amarnathFamily, ayodhyaFamily, bankeBihariFamily, dwarkaFamily, goldenTempleFamily, guruvayurFamily, jagannathFamily, kamakhyaFamily, kashiFamily, kedarnathBadrinathFamily, khatuShyamFamily, mahakalFamily, meenakshiFamily, omkareshwarFamily, padmanabhaswamyFamily, rameswaramFamily, sabarimalaFamily, shirdiFamily, siddhivinayakFamily, somnathFamily, srisailamFamily, tirumalaFamily, vaishnoDeviFamily]

export function familySheetFor(templeId: string): FamilySheet | undefined {
  return FAMILY_SHEETS.find((s) => s.templeId === templeId)
}
