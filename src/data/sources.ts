import type { SourceRef } from './devotee'

/**
 * Where each temple's facts on this site come from, and the day each page was last read.
 * Official pages (the temple, its trust or a government site) come first; press reports are
 * used only where no official page covers a fact, and show as "press report".
 *
 * scripts/check-sources.mjs reads this list every day (GitHub Actions), fingerprints each
 * page and opens an issue when one changes or a check date gets old. It never edits the site.
 */
export const DATA_CHECKED_ON = '2026-12-27'

/** After this many days a temple's check shows as old, and the daily check flags it. */
export const STALE_AFTER_DAYS = 45

const D = DATA_CHECKED_ON

export const TEMPLE_SOURCES: Record<string, SourceRef[]> = {
  tirumala: [
    { label: 'TTD booking portal, latest updates', url: 'https://ttdevasthanams.ap.gov.in', kind: 'temple', checkedOn: D },
    { label: 'TTD dress code, tirumala.org', url: 'https://tirumala.org/DressCode.aspx', kind: 'temple', checkedOn: '2026-12-26' },
    {
      label: 'The Hans India, 13 Dec 2026 (March 2027 quota notice)',
      url: 'https://www.thehansindia.com/news/cities/tirupathi/ttd-online-quota-for-march-to-be-released-from-dec-19-1151087',
      kind: 'press',
      checkedOn: D,
    },
  ],
  ayodhya: [
    {
      label: 'DD News, winter darshan timings',
      url: 'https://ddnews.gov.in/en/ayodhya-ram-temple-revises-darshan-timings-from-november-1/',
      kind: 'government',
      checkedOn: D,
    },
    {
      label: 'ANI, Oct 2026 (pass booking changes)',
      url: 'https://www.newkerala.com/news/a/ram-temple-trust-extends-sugam-darshan-pass-booking-778.htm',
      kind: 'press',
      checkedOn: D,
    },
  ],
  kashi: [
    { label: 'Shri Kashi Vishwanath Temple Trust, aarti timings', url: 'https://shrikashivishwanath.org/general/aarti', kind: 'temple', checkedOn: D },
    {
      label: 'Shri Kashi Vishwanath Temple Trust, FAQ',
      url: 'https://www.shrikashivishwanath.org/pdffile/FAQ_SHRI_KASHI_VISHWANTH_TEMPLE_2_0_pdf.pdf',
      kind: 'temple',
      checkedOn: D,
    },
  ],
  mahakal: [
    {
      label: 'Dainik Jagran, Apr 2026 (Bhasma Aarti booking)',
      url: 'https://english.dainikjagranmpcg.com/states/madhya-pradesh/mahakal-temple-bhasma-aarti-booking-goes-fully-online/article-16883',
      kind: 'press',
      checkedOn: D,
    },
    {
      label: 'IANS in The Hans India, 19 Dec 2026 (New Year VIP darshan)',
      url: 'https://www.thehansindia.com/news/national/no-vip-darshan-at-ujjain-mahakal-temple-during-christmas-new-year-holiday-period-1153358',
      kind: 'press',
      checkedOn: D,
    },
  ],
  shirdi: [
    { label: 'Shri Saibaba Sansthan Trust, FAQ', url: 'https://sai.org.in/en/faq', kind: 'temple', checkedOn: D },
    { label: 'Sansthan booking portal', url: 'https://online.sai.org.in', kind: 'temple', checkedOn: '2026-12-26' },
  ],
  'vaishno-devi': [
    { label: 'Shri Mata Vaishno Devi Shrine Board', url: 'https://www.maavaishnodevi.org/home', kind: 'temple', checkedOn: D },
    {
      label: 'India TV, 26 Dec 2026 (yatra suspended)',
      url: 'https://www.indiatvnews.com/jammu-and-kashmir/vaishno-devi-yatra-suspended-until-further-notice-all-flights-to-and-from-srinagar-cancelled-2026-12-26-1062898',
      kind: 'press',
      checkedOn: D,
    },
    {
      label: 'India TV, Dec 2025 (RFID card time limits)',
      url: 'https://www.indiatvnews.com/news/india/vaishno-devi-yatra-gets-new-timing-rules-begin-within-12-hours-return-within-24-2025-12-24-1023056',
      kind: 'press',
      checkedOn: D,
    },
  ],
  sabarimala: [
    {
      label: 'Kerala Tourism event calendar 2026-27',
      url: 'https://www.keralatourism.org/ktadmin/img/file_upload/lowres/digital-event-calendar-2026-27-0c8f278c72.pdf',
      kind: 'government',
      checkedOn: D,
    },
    {
      label: 'Onmanorama, 22 Dec 2026 (spot booking stopped)',
      url: 'https://www.onmanorama.com/news/kerala/2026/12/22/sabarimala-spot-bookings-halted-kerala-high-court.html',
      kind: 'press',
      checkedOn: D,
    },
    {
      label: 'Kerala Kaumudi, 22 Dec 2026 (Virtual-Q release)',
      url: 'https://keralakaumudi.com/kerala/general/sabarimala-makaravilakku-virtual-booking-30000-slots-1840025',
      kind: 'press',
      checkedOn: D,
    },
  ],
  guruvayur: [
    {
      label: 'Kerala Tourism event calendar 2026-27',
      url: 'https://www.keralatourism.org/ktadmin/img/file_upload/lowres/digital-event-calendar-2026-27-0c8f278c72.pdf',
      kind: 'government',
      checkedOn: D,
    },
    {
      label: 'Kerala Tourism, Guruvayur dress code',
      url: 'https://www.keralatourism.org/faq/is-there-any-dress-code-for-guruvayur-temple',
      kind: 'government',
      checkedOn: D,
    },
    {
      label: 'India TV, Jul 2026 (timings, online darshan trial)',
      url: 'https://www.indiatvnews.com/news/india/guruvayur-temple-in-kerala-to-introduce-online-darshan-booking-from-august-4-on-a-trial-basis-2026-07-28-1049598',
      kind: 'press',
      checkedOn: D,
    },
  ],
  padmanabhaswamy: [
    {
      label: 'Kerala Tourism, Padmanabhaswamy Temple',
      url: 'https://www.keralatourism.org/destination/padmanabha-swamy-temple-thiruvananthapuram/13/',
      kind: 'government',
      checkedOn: D,
    },
    {
      label: 'Kerala Tourism, Padmanabhaswamy dress code',
      url: 'https://www.keralatourism.org/faq/is-there-any-dress-code-for-padmanabha-swamy-temple',
      kind: 'government',
      checkedOn: D,
    },
  ],
  rameswaram: [{ label: 'Tamil Nadu HR&CE, Ramanathaswamy Temple', url: 'https://rameswaramramanathar.hrce.tn.gov.in', kind: 'government', checkedOn: D }],
  meenakshi: [{ label: 'Tamil Nadu HR&CE, Meenakshi Amman Temple', url: 'https://maduraimeenakshi.hrce.tn.gov.in', kind: 'government', checkedOn: D }],
  srisailam: [
    {
      label: 'The Hans India, 26 Dec 2026 (January 2027 tickets)',
      url: 'https://www.thehansindia.com/news/cities/kurnool/srisailam-tickets-open-for-jan-2027-1155878',
      kind: 'press',
      checkedOn: D,
    },
    {
      label: 'Deccan Chronicle, 3 Aug 2026 (Sparsha slots)',
      url: 'https://www.deccanchronicle.com/southern-states/andhra-pradesh/srisailam-revises-darshan-timings-to-ease-pilgrim-rush-1976246',
      kind: 'press',
      checkedOn: D,
    },
  ],
  somnath: [
    { label: 'Shree Somnath Trust, FAQ', url: 'https://somnath.org/faq/', kind: 'temple', checkedOn: D },
    { label: 'Shree Somnath Trust, home page notice', url: 'https://somnath.org', kind: 'temple', checkedOn: D },
  ],
  jagannath: [
    {
      label: 'PTI in ThePrint (dress code from 1 Jan 2024)',
      url: 'https://theprint.in/india/shorts-ripped-jeans-skirts-not-allowed-in-puris-jagannath-temple-as-dress-code-comes-into-force/1907294',
      kind: 'press',
      checkedOn: D,
    },
    {
      label: 'OdishaTV, 25 Dec 2026 (New Year darshan)',
      url: 'https://odishatv.in/odisha/puri-srimandir-gears-up-for-new-year-rush-special-darshan-arrangements-from-dec-31-to-jan-3-12946907',
      kind: 'press',
      checkedOn: D,
    },
  ],
  siddhivinayak: [{ label: 'Siddhivinayak Temple Trust, schedule', url: 'https://www.siddhivinayak.org/temple-schedule/', kind: 'temple', checkedOn: D }],
  dwarka: [{ label: 'Dwarkadhish Temple, timetable', url: 'https://www.dwarkadhish.org/jagad-mandir/time-table/', kind: 'temple', checkedOn: D }],
  'banke-bihari': [
    { label: 'bihariji.org, festival calendar', url: 'https://bihariji.org/public/festivals.aspx', kind: 'temple', checkedOn: D },
    { label: 'bihariji.org, do’s and don’ts', url: 'https://bihariji.org/public/DonNDonts.aspx', kind: 'temple', checkedOn: D },
    {
      label: 'Lalluram, 10 Nov 2026 (winter timings)',
      url: 'https://lalluram.com/banke-bihari-temple-winter-darshan-timings-from-november-11/',
      kind: 'press',
      checkedOn: D,
    },
  ],
  'khatu-shyam': [{ label: 'Listed committee site (not confirmed)', url: 'https://shrishyammandir.com', kind: 'listed', checkedOn: D }],
  'kedarnath-badrinath': [
    { label: 'Uttarakhand registration portal', url: 'https://registrationandtouristcare.uk.gov.in', kind: 'government', checkedOn: D },
    {
      label: 'All India Radio, 11 Nov 2026 (Kedarnath winter closing)',
      url: 'https://newsonair.gov.in/kedarnath-and-yamunotri-dhams-to-close-for-winter-today/',
      kind: 'government',
      checkedOn: D,
    },
    {
      label: 'Business Today, 2 Dec 2026 (winter seats)',
      url: 'https://www.businesstoday.in/latest/trends/photo/winter-char-dham-2026-where-kedarnath-badrinath-gangotri-and-yamunotris-deities-sit-until-spring-570574-2026-12-02',
      kind: 'press',
      checkedOn: D,
    },
  ],
  'golden-temple': [
    { label: 'SGPC, daily timetable', url: 'https://old.sgpc.net/time_eng.asp', kind: 'temple', checkedOn: D },
    { label: 'SGPC, sarai booking warning', url: 'https://sgpc.net/?p=277', kind: 'temple', checkedOn: D },
  ],
  kamakhya: [{ label: 'Maa Kamakhya Devalaya', url: 'https://maakamakhya.org', kind: 'temple', checkedOn: D }],
  omkareshwar: [
    { label: 'Shri Omkareshwar Temple Trust, ticket page', url: 'https://shriomkareshwar.org/OnlineTicketBooking.aspx', kind: 'temple', checkedOn: D },
    { label: 'Shri Omkareshwar Temple Trust, FAQ', url: 'https://shriomkareshwar.org/FAQ.aspx', kind: 'temple', checkedOn: D },
  ],
  amarnath: [
    { label: 'Shri Amarnathji Shrine Board', url: 'https://jksasb.nic.in', kind: 'government', checkedOn: D },
    {
      label: 'All India Radio, Apr 2026 (registration rules)',
      url: 'https://newsonair.gov.in/advance-registration-for-amarnath-yatra-to-begin-from-april-15',
      kind: 'government',
      checkedOn: D,
    },
  ],
}

export function sourcesFor(templeId: string): SourceRef[] {
  return TEMPLE_SOURCES[templeId] ?? []
}

/** Whole days between an ISO check date and `now`. */
export function daysSince(iso: string, now: Date): number {
  return Math.floor((now.getTime() - new Date(`${iso}T00:00:00+05:30`).getTime()) / 86_400_000)
}
