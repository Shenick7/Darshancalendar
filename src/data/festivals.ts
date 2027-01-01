/**
 * Major festivals at the temples DarshanSlot covers, for the next 12 months.
 *
 * Rule: every dated entry names the source it was read from. A festival whose date we
 * could not confirm from an official temple or government page, or from two independent
 * panchang sources that agree, is listed in FESTIVALS_AWAITING with no date.
 *
 * Trust labels (shown next to every date, same words as the quota calendar):
 *   confirmed: published by the temple itself on its own site.
 *   expected: printed in a government holiday list, a state tourism calendar, or a
 *             published panchang. The temple fixes the exact day by its own almanac
 *             and can differ by a day.
 *   reported: kept for older data; no dated entry uses it now (official sources only).
 *   awaiting: no dated announcement yet (FESTIVALS_AWAITING).
 *
 * Panchang dates follow Drik Panchang for the temple city (or New Delhi when the
 * festival is kept the same day across India). Cross-checked against a second
 * panchang. Regional rules already in this file: Kerala Makaravilakku stays on the
 * Kerala Tourism day (14 Jan), not the Malayalam-calendar day some panchangs print
 * (15 Jan). Vaikunta Ekadasi is the Shukla Ekadasi that falls in Dhanurmasa; some
 * Gregorian years have none.
 *
 * Checked 1 Jan 2027. Re-check when the temples publish their own notices.
 */

export const FESTIVALS_REVIEWED_ON = '2027-01-01'

export type FestivalSourceId =
  | 'dopt2027'
  | 'keralaTourismEvents'
  | 'keralaTourismCalendar'
  | 'bihariji'
  | 'drikRathaSaptami'
  | 'drikAmalaki'
  | 'drikPainkuni'
  | 'drikChitraPournami'
  | 'drikKartikPurnima'
  | 'drikGuruvayurEkadasi'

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
  drikRathaSaptami: {
    id: 'drikRathaSaptami',
    label: 'Drik Panchang, Ratha Saptami 2027 (Tirupati)',
    url: 'https://www.drikpanchang.com/festivals/ratha-saptami/ratha-saptami-date-time.html?year=2027&geoname-id=1254360',
  },
  drikAmalaki: {
    id: 'drikAmalaki',
    label: 'Drik Panchang, Amalaki Ekadashi 2027 (New Delhi)',
    url: 'https://www.drikpanchang.com/ekadashis/amalaki/amalaki-ekadashi-date-time.html?year=2027',
  },
  drikPainkuni: {
    id: 'drikPainkuni',
    label: 'Drik Panchang, Malayalam festivals 2027 (Thiruvananthapuram)',
    url: 'https://www.drikpanchang.com/malayalam/calendar/malayalam-calendar.html?year=2027&geoname-id=1254163',
  },
  drikChitraPournami: {
    id: 'drikChitraPournami',
    label: 'Drik Panchang, Chitra Pournami 2027 (Madurai)',
    url: 'https://www.drikpanchang.com/festivals/chitra-pournami/chitra-pournami-date-time.html?geoname-id=1264521&year=2027',
  },
  drikKartikPurnima: {
    id: 'drikKartikPurnima',
    label: 'Drik Panchang, Kartik Purnima 2027 (Vadodara)',
    url: 'https://www.drikpanchang.com/purnima/kartik/kartik-purnima-date-time.html?year=2027&geoname-id=1253573',
  },
  drikGuruvayurEkadasi: {
    id: 'drikGuruvayurEkadasi',
    label: 'Drik Panchang, Malayalam festivals 2027 (Thiruvananthapuram)',
    url: 'https://www.drikpanchang.com/malayalam/calendar/malayalam-calendar.html?year=2027&geoname-id=1254163',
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
  | 'tirumalaRathaSaptami'
  | 'khatuPhalgunMela'
  | 'painkuni'
  | 'chithirai'
  | 'palitanaKartikPurnima'
  | 'guruvayurEkadasi'

export const FESTIVALS: Festival[] = [
  // "Makaravilakku 14 January 2027 Sabarimala Dharma Sastha Temple, Pathanamthitta" (ETV Bharat gives the same day)
  { id: 'makaravilakku', name: 'Makaravilakku (Makara Jyothi)', templeIds: ['sabarimala'], start: '2027-01-14', trust: 'expected', sourceId: 'keralaTourismEvents' },
  // "Guruvayur Aanayottam, Guruvayur Sree Krishna Temple, Thrissur, 18 Feb 2027" (opens the ten-day festival)

  { id: 'guruvayurUtsavam', name: 'Guruvayur Utsavam begins (Aanayottam)', templeIds: ['guruvayur'], start: '2027-02-18', trust: 'expected', sourceId: 'keralaTourismCalendar' },
  // Magha Shukla Saptami. Drik Panchang Tirupati and New Delhi: 13 Feb 2027. mPanchang agrees.
  // TTD had not yet posted the 2027 vahana timetable on news.tirumala.org (checked 1 Jan 2027).
  { id: 'tirumalaRathaSaptami', name: 'Ratha Saptami', templeIds: ['tirumala'], start: '2027-02-13', trust: 'expected', sourceId: 'drikRathaSaptami' },
  // DoPT RH: "Maha Shivratri March 06"
  { id: 'mahaShivaratri', name: 'Maha Shivaratri', templeIds: ['kashi', 'mahakal', 'somnath', 'rameswaram', 'srisailam', 'omkareshwar'], start: '2027-03-06', trust: 'expected', sourceId: 'dopt2027' },
  // Phalguna Shukla Ekadashi, the main day of the Khatu mela. Drik New Delhi and Prokerala: 18 Mar 2027.
  // The Sikar administration announces the full mela window separately; only the Ekadashi day is dated here.
  { id: 'khatuPhalgunMela', name: 'Phalgun Lakkhi Mela (Amalaki Ekadashi)', templeIds: ['khatu-shyam'], start: '2027-03-18', trust: 'expected', sourceId: 'drikAmalaki' },
  // The temple's own calendar: Aamla Ekadashi Thu 18 Mar 2027 ("Colourful Holi celebrations start"),
  // Holika Dahan Sun 21 Mar, Dhulendi Mon 22 Mar. (The national holiday list has Holi on 23 Mar.)
  { id: 'holi', name: 'Holi at Banke Bihari (Aamla Ekadashi to Dhulendi)', templeIds: ['banke-bihari'], start: '2027-03-18', end: '2027-03-22', trust: 'confirmed', sourceId: 'bihariji' },
  // Painkuni Uthram / Arattu day. Drik Malayalam calendar for Thiruvananthapuram and Prokerala: 22 Mar 2027.
  // The ten-day utsavam start is set by the temple; only the Uthram / Arattu day is dated here.
  { id: 'painkuni', name: 'Painkuni Utsavam (Arattu / Painkuni Uthram)', templeIds: ['padmanabhaswamy'], start: '2027-03-22', trust: 'expected', sourceId: 'drikPainkuni' },
  // DoPT RH: "Vaisakhi ... April 14"
  { id: 'vaisakhi', name: 'Vaisakhi', templeIds: ['golden-temple'], start: '2027-04-14', trust: 'expected', sourceId: 'dopt2027' },
  // DoPT Annexure I: "Ram Navami April 15"
  { id: 'ramNavami', name: 'Ram Navami', templeIds: ['ayodhya', 'shirdi'], start: '2027-04-15', trust: 'expected', sourceId: 'dopt2027' },
  // DoPT Annexure I: "Mahavir Jayanti April 19". Tirths whose official pages name the day.
  { id: 'mahavirJayanti', name: 'Mahavir Jayanti', templeIds: ['shri-mahavirji', 'pavapuri', 'rajgir-kundalpur', 'moodbidri'], start: '2027-04-19', trust: 'expected', sourceId: 'dopt2027' },
  // Chithirai Pournami, the Theertham / Kallazhagar day. Drik Madurai and the Madurai Tamil calendar: 20 Apr 2027.
  // HR&CE publishes the twelve-day programme nearer the festival; only the Pournami day is dated here.
  { id: 'chithirai', name: 'Chithirai Thiruvizha (Chitra Pournami)', templeIds: ['meenakshi'], start: '2027-04-20', trust: 'expected', sourceId: 'drikChitraPournami' },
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
  // Kartik Shukla Purnima. The pedhi names the tithi (Kartik Sud 15), not a civil date.
  // Drik Vadodara and New Delhi, and Prokerala: 14 Nov 2027. Purnima ends 08:55 AM that morning, after sunrise.
  { id: 'palitanaKartikPurnima', name: 'Kartik Purnima yatra at Shatrunjaya', templeIds: ['palitana'], start: '2027-11-14', trust: 'expected', sourceId: 'drikKartikPurnima' },
  // DoPT Annexure I: "Guru Nanak's Birthday November 14"
  { id: 'guruNanak', name: 'Guru Nanak Gurpurab', templeIds: ['golden-temple'], start: '2027-11-14', trust: 'expected', sourceId: 'dopt2027' },
  // Vrischikam Shukla Ekadasi. Drik Malayalam calendar (Thiruvananthapuram) and Drik New Delhi: 9 Dec 2027.
  // In 2026 the Devaswom kept 21 Nov while some panchangs listed 20 Nov; 2027 both rules give 9 Dec.
  { id: 'guruvayurEkadasi', name: 'Guruvayur Ekadasi', templeIds: ['guruvayur'], start: '2027-12-09', trust: 'expected', sourceId: 'drikGuruvayurEkadasi' },
]

export type AwaitingFestivalId =
  | 'tirumalaBrahmotsavam'
  | 'tirumalaVaikuntaEkadasi'
  | 'kedarnathOpening'
  | 'ambubachi'
  | 'amarnathYatra'
  | 'ayodhyaPratishtha'

export interface AwaitingFestival {
  id: AwaitingFestivalId
  name: string
  templeId: string
}

/** Big festivals in the next 12 months with no dated official notice yet. Shown without a date. */
export const FESTIVALS_AWAITING: AwaitingFestival[] = [
  { id: 'tirumalaBrahmotsavam', name: 'Salakatla Brahmotsavam 2027', templeId: 'tirumala' },
  // Drik Panchang: "No Vaikuntha Ekadashi Vrat in the year 2027". Last was 20 Dec 2026; next is 8 Jan 2028.
  { id: 'tirumalaVaikuntaEkadasi', name: 'Vaikunta Ekadasi: none in calendar year 2027', templeId: 'tirumala' },
  { id: 'kedarnathOpening', name: 'Kedarnath and Badrinath opening days 2027', templeId: 'kedarnath-badrinath' },
  { id: 'ambubachi', name: 'Ambubachi Mela 2027', templeId: 'kamakhya' },
  { id: 'amarnathYatra', name: 'Amarnath Yatra 2027 dates and registration', templeId: 'amarnath' },
  // The trust keeps Pratishtha Dwadashi (Pausha Shukla Dwadashi), not the Gregorian 22 Jan.
  // Drik lists Dwadashi on 19 Jan; Prokerala's sunrise tithi on 19 Jan is still Ekadashi. Left undated.
  { id: 'ayodhyaPratishtha', name: 'Pran Pratishtha anniversary 2027', templeId: 'ayodhya' },
]
