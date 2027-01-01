import type { FamilySheet } from './types'
import { amarnathFamily } from './amarnath.ts'
import { ayodhyaFamily } from './ayodhya.ts'
import { bankeBihariFamily } from './banke-bihari.ts'
import { bawangajaFamily } from './bawangaja.ts'
import { dilwaraFamily } from './dilwara.ts'
import { dwarkaFamily } from './dwarka.ts'
import { girnarFamily } from './girnar.ts'
import { goldenTempleFamily } from './golden-temple.ts'
import { guruvayurFamily } from './guruvayur.ts'
import { hastinapurFamily } from './hastinapur.ts'
import { jagannathFamily } from './jagannath.ts'
import { kamakhyaFamily } from './kamakhya.ts'
import { kashiFamily } from './kashi.ts'
import { kedarnathBadrinathFamily } from './kedarnath-badrinath.ts'
import { khajurahoJainFamily } from './khajuraho-jain.ts'
import { khatuShyamFamily } from './khatu-shyam.ts'
import { kulpakjiFamily } from './kulpakji.ts'
import { kundalpurMpFamily } from './kundalpur-mp.ts'
import { lodurvaFamily } from './lodurva.ts'
import { mahakalFamily } from './mahakal.ts'
import { mahudiFamily } from './mahudi.ts'
import { meenakshiFamily } from './meenakshi.ts'
import { moodbidriFamily } from './moodbidri.ts'
import { muktagiriFamily } from './muktagiri.ts'
import { nakodaFamily } from './nakoda.ts'
import { omkareshwarFamily } from './omkareshwar.ts'
import { padmanabhaswamyFamily } from './padmanabhaswamy.ts'
import { palitanaFamily } from './palitana.ts'
import { pavapuriFamily } from './pavapuri.ts'
import { rajgirKundalpurFamily } from './rajgir-kundalpur.ts'
import { rameswaramFamily } from './rameswaram.ts'
import { ranakpurFamily } from './ranakpur.ts'
import { sabarimalaFamily } from './sabarimala.ts'
import { sammedShikharjiFamily } from './sammed-shikharji.ts'
import { shankheshwarFamily } from './shankheshwar.ts'
import { shirdiFamily } from './shirdi.ts'
import { shravanabelagolaFamily } from './shravanabelagola.ts'
import { shriMahavirjiFamily } from './shri-mahavirji.ts'
import { siddhivinayakFamily } from './siddhivinayak.ts'
import { somnathFamily } from './somnath.ts'
import { sonagiriFamily } from './sonagiri.ts'
import { srisailamFamily } from './srisailam.ts'
import { tarangaFamily } from './taranga.ts'
import { tirumalaFamily } from './tirumala.ts'
import { vaishnoDeviFamily } from './vaishno-devi.ts'

/**
 * All family visit sheets. Used by the static temple pages (scripts/prerender.mjs) and tests.
 * The app loads one sheet at a time (src/components/FamilySheet.tsx), so this list never
 * enters the main JS bundle.
 */
export const FAMILY_SHEETS: FamilySheet[] = [amarnathFamily, ayodhyaFamily, bankeBihariFamily, bawangajaFamily, dilwaraFamily, dwarkaFamily, girnarFamily, goldenTempleFamily, guruvayurFamily, hastinapurFamily, jagannathFamily, kamakhyaFamily, kashiFamily, kedarnathBadrinathFamily, khajurahoJainFamily, khatuShyamFamily, kulpakjiFamily, kundalpurMpFamily, lodurvaFamily, mahakalFamily, mahudiFamily, meenakshiFamily, moodbidriFamily, muktagiriFamily, nakodaFamily, omkareshwarFamily, padmanabhaswamyFamily, palitanaFamily, pavapuriFamily, rajgirKundalpurFamily, rameswaramFamily, ranakpurFamily, sabarimalaFamily, sammedShikharjiFamily, shankheshwarFamily, shirdiFamily, shravanabelagolaFamily, shriMahavirjiFamily, siddhivinayakFamily, somnathFamily, sonagiriFamily, srisailamFamily, tarangaFamily, tirumalaFamily, vaishnoDeviFamily]

export function familySheetFor(templeId: string): FamilySheet | undefined {
  return FAMILY_SHEETS.find((s) => s.templeId === templeId)
}
