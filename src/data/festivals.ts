/**
 * Major festivals at the temples DarshanSlot covers, for the next 12 months.
 *
 * Rule: every dated entry names the source it was read from. A festival whose date we
 * could not find in an official temple or government source is listed
 * in FESTIVALS_AWAITING with no date, never guessed or worked out from a panchang.
 *
 * Trust labels (shown next to every date, same words as the quota calendar):
 *   confirmed: published by the temple itself on its own site.
 *   expected: printed in a government holiday list or a state tourism calendar. The temple
 *             fixes the exact day by its own almanac and can differ by a day.
 *   reported: kept for older data; no dated entry uses it now (official sources only).
 *   awaiting: no dated announcement yet (FESTIVALS_AWAITING).
 *
 * Checked 27 Dec 2026. Re-check when the temples publish their own notices.
 */

export const FESTIVALS_REVIEWED_ON = '2026-12-27'

export type FestivalSourceId =
  | 'dopt2027'
  | 'keralaTourismEvents'
  | 'keralaTourismCalendar'
  | 'bihariji'

export interface FestivalSource {
  id: FestivalSourceId
  /** English name of the publisher and document, shown as the source line. */
  label: string
  url: string
}

export const FESTIVAL_SOURCES: Record<FestivalSourceId, FestivalSource> = {
  dopt2027: {
    id: 'dopt2027',
    label: 'Government of India holiday list 2027 (DoPT O.M. 12/2/2023-JCA, 16 Jul 2026)',
    // The OM as forwarded by the Department of Posts (letter Y-21/2/2026-PE-II-DOP, 8 Sep 2026).
    url: 'https://utilities.cept.gov.in/dop/pdfbind.ashx?id=15435',
  },
  keralaTourismEvents: {
    id: 'keralaTourismEvents',
    label: 'Kerala Tourism Digital Event Calendar 2026-27 (Government of Kerala)',
    url: 'https://www.keralatourism.org/ktadmin/img/file_upload/lowres/digital-event-calendar-2026-27-0c8f278c72.pdf',
  },
  keralaTourismCalendar: {
    id: 'keralaTourismCalendar',
    label: 'Kerala Tourism festival calendar (Government of Kerala)',
    url: 'https://www.keralatourism.org/festivalcalendar/',
  },
  bihariji: {
    id: 'bihariji',
    label: 'Shri Banke Bihari Ji Temple, festival calendar',
    url: 'https://bihariji.org/public/festivals.aspx',
  },
}

export type FestivalTrust = 'confirmed' | 'expected' | 'reported'

export interface Festival {
  /** Also the i18n key suffix: festival names live in the dictionaries as fest_<id>. */
  id: FestivalId
  /** English name, kept next to the translated one so it matches official notices. */
  name: string
  templeIds: string[]
  /** YYYY-MM-DD, IST calendar day. */
  start: string
  /** Last day, inclusive. Omitted for a single day. */
  end?: string
  trust: FestivalTrust
  sourceId: FestivalSourceId
}

export type FestivalId =
  | 'makaravilakku'
  | 'guruvayurUtsavam'
  | 'mahaShivaratri'
  | 'holi'
  | 'vaisakhi'
  | 'ramNavami'
  | 'rathYatra'
  | 'janmashtami'
  | 'ganeshChaturthi'
  | 'navratri'
  | 'vijayadashami'
  | 'mahavirJayanti'
  | 'diwali'
  | 'guruNanak'

export const FESTIVALS: Festival[] = [
  // "Makaravilakku 14 January 2027 Sabarimala Dharma Sastha Temple, Pathanamthitta" (ETV Bharat gives the same day)
  { id: 'makaravilakku', name: 'Makaravilakku (Makara Jyothi)', templeIds: ['sabarimala'], start: '2027-01-14', trust: 'expected', sourceId: 'keralaTourismEvents' },
  // "Guruvayur Aanayottam, Guruvayur Sree Krishna Temple, Thrissur, 18 Feb 2027" (opens the ten-day festival)

  { id: 'guruvayurUtsavam', name: 'Guruvayur Utsavam begins (Aanayottam)', templeIds: ['guruvayur'], start: '2027-02-18', trust: 'expected', sourceId: 'keralaTourismCalendar' },
  // DoPT RH: "Maha Shivratri March 06"
  { id: 'mahaShivaratri', name: 'Maha Shivaratri', templeIds: ['kashi', 'mahakal', 'somnath', 'rameswaram', 'srisailam', 'omkareshwar'], start: '2027-03-06', trust: 'expected', sourceId: 'dopt2027' },
  // The temple's own calendar: Aamla Ekadashi Thu 18 Mar 2027 ("Colourful Holi celebrations start"),
  // Holika Dahan Sun 21 Mar, Dhulendi Mon 22 Mar. (The national holiday list has Holi on 23 Mar.)
  { id: 'holi', name: 'Holi at Banke Bihari (Aamla Ekadashi to Dhulendi)', templeIds: ['banke-bihari'], start: '2027-03-18', end: '2027-03-22', trust: 'confirmed', sourceId: 'bihariji' },
  // DoPT RH: "Vaisakhi ... April 14"
  { id: 'vaisakhi', name: 'Vaisakhi', templeIds: ['golden-temple'], start: '2027-04-14', trust: 'expected', sourceId: 'dopt2027' },
  // DoPT Annexure I: "Ram Navami April 15"
  { id: 'ramNavami', name: 'Ram Navami', templeIds: ['ayodhya', 'shirdi'], start: '2027-04-15', trust: 'expected', sourceId: 'dopt2027' },
  // DoPT Annexure I: "Mahavir Jayanti April 19". Tirths whose official pages name the day.
  { id: 'mahavirJayanti', name: 'Mahavir Jayanti', templeIds: ['shri-mahavirji', 'pavapuri', 'rajgir-kundalpur', 'moodbidri'], start: '2027-04-19', trust: 'expected', sourceId: 'dopt2027' },
  // DoPT RH: "Rath Yatra July 05"
  { id: 'rathYatra', name: 'Rath Yatra', templeIds: ['jagannath'], start: '2027-07-05', trust: 'expected', sourceId: 'dopt2027' },
  // DoPT Annexure I: "Janmashtami (Vaishnav) August 25"
  { id: 'janmashtami', name: 'Janmashtami', templeIds: ['dwarka', 'banke-bihari'], start: '2027-08-25', trust: 'expected', sourceId: 'dopt2027' },
  // DoPT RH: "Ganesh Chaturthi / Vinayak Chaturthi September 04"
  { id: 'ganeshChaturthi', name: 'Ganesh Chaturthi', templeIds: ['siddhivinayak'], start: '2027-09-04', trust: 'expected', sourceId: 'dopt2027' },
  // DoPT RH: "Dussehra (Saptami) October 06", "(Mahashtami) October 07", "(Mahanavmi) October 08"
  { id: 'navratri', name: 'Navratri: Saptami, Ashtami and Navami', templeIds: ['kamakhya', 'vaishno-devi'], start: '2027-10-06', end: '2027-10-08', trust: 'expected', sourceId: 'dopt2027' },
  // DoPT Annexure I: "Dussehra (Vijaya Dashmi) October 09"
  { id: 'vijayadashami', name: 'Vijayadashami (Dussehra)', templeIds: ['shirdi'], start: '2027-10-09', trust: 'expected', sourceId: 'dopt2027' },
  // DoPT Annexure I: "Diwali (Deepavali) October 29"
  { id: 'diwali', name: 'Diwali', templeIds: ['ayodhya', 'golden-temple', 'pavapuri'], start: '2027-10-29', trust: 'expected', sourceId: 'dopt2027' },
  // DoPT Annexure I: "Guru Nanak's Birthday November 14"
  { id: 'guruNanak', name: 'Guru Nanak Gurpurab', templeIds: ['golden-temple'], start: '2027-11-14', trust: 'expected', sourceId: 'dopt2027' },
]

export type AwaitingFestivalId =
  | 'tirumalaRathaSaptami'
  | 'tirumalaBrahmotsavam'
  | 'tirumalaVaikuntaEkadasi'
  | 'kedarnathOpening'
  | 'ambubachi'
  | 'chithirai'
  | 'amarnathYatra'
  | 'guruvayurEkadasi'
  | 'khatuPhalgunMela'
  | 'ayodhyaPratishtha'
  | 'painkuni'
  | 'palitanaKartikPurnima'

export interface AwaitingFestival {
  id: AwaitingFestivalId
  name: string
  templeId: string
}

/** Big festivals in the next 12 months with no dated official notice yet. Shown without a date. */
export const FESTIVALS_AWAITING: AwaitingFestival[] = [
  { id: 'tirumalaRathaSaptami', name: 'Ratha Saptami 2027', templeId: 'tirumala' },
  { id: 'tirumalaBrahmotsavam', name: 'Salakatla Brahmotsavam 2027', templeId: 'tirumala' },
  { id: 'tirumalaVaikuntaEkadasi', name: 'Vaikunta Ekadasi 2027', templeId: 'tirumala' },
  { id: 'kedarnathOpening', name: 'Kedarnath and Badrinath opening days 2027', templeId: 'kedarnath-badrinath' },
  { id: 'ambubachi', name: 'Ambubachi Mela 2027', templeId: 'kamakhya' },
  { id: 'chithirai', name: 'Chithirai Thiruvizha 2027', templeId: 'meenakshi' },
  { id: 'amarnathYatra', name: 'Amarnath Yatra 2027 dates and registration', templeId: 'amarnath' },
  { id: 'guruvayurEkadasi', name: 'Guruvayur Ekadasi 2027', templeId: 'guruvayur' },
  { id: 'khatuPhalgunMela', name: 'Phalgun Lakkhi Mela 2027', templeId: 'khatu-shyam' },
  { id: 'ayodhyaPratishtha', name: 'Pran Pratishtha anniversary 2027', templeId: 'ayodhya' },
  { id: 'painkuni', name: 'Painkuni Utsavam 2027', templeId: 'padmanabhaswamy' },
  // The pedhi gives the tithi (Kartik Sud 15), not a calendar date.
  { id: 'palitanaKartikPurnima', name: 'Kartik Purnima yatra at Shatrunjaya 2027', templeId: 'palitana' },
]
