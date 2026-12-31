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
import { padmanabhaswamyGuide } from './padmanabhaswamy.ts'
import { guruvayurGuide } from './guruvayur.ts'
import { rameswaramGuide } from './rameswaram.ts'
import { meenakshiGuide } from './meenakshi.ts'
import { kedarnathBadrinathGuide } from './kedarnath-badrinath.ts'
import { kamakhyaGuide } from './kamakhya.ts'
import { khatuShyamGuide } from './khatu-shyam.ts'
import { dwarkaGuide } from './dwarka.ts'
import { bankeBihariGuide } from './banke-bihari.ts'
import { srisailamGuide } from './srisailam.ts'
import { omkareshwarGuide } from './omkareshwar.ts'
import { amarnathGuide } from './amarnath.ts'

import { palitanaGuide } from './palitana.ts'
import { girnarGuide } from './girnar.ts'
import { shankheshwarGuide } from './shankheshwar.ts'
import { tarangaGuide } from './taranga.ts'
import { mahudiGuide } from './mahudi.ts'
import { ranakpurGuide } from './ranakpur.ts'
import { dilwaraGuide } from './dilwara.ts'
import { nakodaGuide } from './nakoda.ts'
import { lodurvaGuide } from './lodurva.ts'
import { shriMahavirjiGuide } from './shri-mahavirji.ts'
import { sammedShikharjiGuide } from './sammed-shikharji.ts'
import { pavapuriGuide } from './pavapuri.ts'
import { rajgirKundalpurGuide } from './rajgir-kundalpur.ts'
import { hastinapurGuide } from './hastinapur.ts'
import { shravanabelagolaGuide } from './shravanabelagola.ts'
import { moodbidriGuide } from './moodbidri.ts'
import { kulpakjiGuide } from './kulpakji.ts'
import { kundalpurMpGuide } from './kundalpur-mp.ts'
import { sonagiriGuide } from './sonagiri.ts'
import { khajurahoJainGuide } from './khajuraho-jain.ts'
import { bawangajaGuide } from './bawangaja.ts'
import { muktagiriGuide } from './muktagiri.ts'

/**
 * All pilgrim guides. Used by the static guide pages (scripts/prerender.mjs) and tests.
 * The app itself imports only ./toc.ts, so guide text never enters the JS bundle.
 */
export const GUIDES: TempleGuide[] = [tirumalaGuide, kashiGuide, vaishnoDeviGuide, shirdiGuide, goldenTempleGuide, ayodhyaGuide, mahakalGuide, sabarimalaGuide, somnathGuide, jagannathGuide, siddhivinayakGuide, padmanabhaswamyGuide, guruvayurGuide, rameswaramGuide, meenakshiGuide, kedarnathBadrinathGuide, kamakhyaGuide, khatuShyamGuide, dwarkaGuide, bankeBihariGuide, srisailamGuide, omkareshwarGuide, amarnathGuide, palitanaGuide, girnarGuide, shankheshwarGuide, tarangaGuide, mahudiGuide, ranakpurGuide, dilwaraGuide, nakodaGuide, lodurvaGuide, shriMahavirjiGuide, sammedShikharjiGuide, pavapuriGuide, rajgirKundalpurGuide, hastinapurGuide, shravanabelagolaGuide, moodbidriGuide, kulpakjiGuide, kundalpurMpGuide, sonagiriGuide, khajurahoJainGuide, bawangajaGuide, muktagiriGuide]

export function guideFor(templeId: string): TempleGuide | undefined {
  return GUIDES.find((g) => g.templeId === templeId)
}
