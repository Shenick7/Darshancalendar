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
/** Official pages read for the 31 Dec 2026 fixes. */
const C = '2026-12-31'

export const TEMPLE_SOURCES: Record<string, SourceRef[]> = {
  tirumala: [
    { label: 'TTD booking portal, latest updates', url: 'https://ttdevasthanams.ap.gov.in', kind: 'temple', checkedOn: D },
    { label: 'TTD dress code, tirumala.org', url: 'https://tirumala.org/DressCode.aspx', kind: 'temple', checkedOn: '2026-12-26' },
    { label: 'TTD notice, 12 Dec 2026 (March 2027 quota)', url: 'https://news.tirumala.org/march-2027-darshan-and-accommodation-quota-details-_-%e0%b0%ae%e0%b0%be%e0%b0%b0%e0%b1%8d%e0%b0%9a%e0%b0%bf-%e0%b0%a8%e0%b1%86%e0%b0%b2-%e0%b0%a6%e0%b0%b0%e0%b1%8d%e0%b0%b6%e0%b0%a8-%e0%b0%ae%e0%b0%b0/', kind: 'temple', checkedOn: C },
    { label: 'TTD, Sarva Darshan', url: 'https://tirumala.org/Sarvadarshanam.aspx', kind: 'temple', checkedOn: C },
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
    { label: 'Kashi Vishwanath Trust, Mangala Aarti booking', url: 'https://shrikashivishwanath.org/frontend/home/poojadetail/c1M2MS9DUG1ydzZQVVFqT0w0SVNydz09', kind: 'temple', checkedOn: C },
    { label: 'Kashi Vishwanath Trust, Sugam Darshan', url: 'https://shrikashivishwanath.org/frontend/home/poojadetail/U3ViQWhsYms2WUoydkx5VkhvazgxUT09', kind: 'temple', checkedOn: C },
    { label: 'Shri Kashi Vishwanath Temple Trust, aarti timings', url: 'https://shrikashivishwanath.org/general/aarti', kind: 'temple', checkedOn: D },
    {
      label: 'Shri Kashi Vishwanath Temple Trust, FAQ',
      url: 'https://www.shrikashivishwanath.org/pdffile/FAQ_SHRI_KASHI_VISHWANTH_TEMPLE_2_0_pdf.pdf',
      kind: 'temple',
      checkedOn: D,
    },
  ],
  mahakal: [
    { label: 'MP Tourism, Mahakaleshwar Temple', url: 'https://www.mptourism.com/mahakaleshwar-jyotirlinga-temple-ujjain-mp.html', kind: 'government', checkedOn: C },
    { label: 'MP Tourism, Bhasma Aarti', url: 'https://www.mptourism.com/bhasm-aarti-at-mahakaleshwar-and-ujjain.html', kind: 'government', checkedOn: C },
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
    { label: 'Sansthan portal FAQ', url: 'https://online.sai.org.in/app/footer/FAQs.html', kind: 'temple', checkedOn: C },
    { label: 'Sansthan, accommodation', url: 'https://sai.org.in/en/node/26', kind: 'temple', checkedOn: C },
    { label: 'Shri Saibaba Sansthan Trust, FAQ', url: 'https://sai.org.in/en/faq', kind: 'temple', checkedOn: D },
    { label: 'Sansthan booking portal', url: 'https://online.sai.org.in', kind: 'temple', checkedOn: '2026-12-26' },
  ],
  'vaishno-devi': [
    { label: 'Shri Mata Vaishno Devi Shrine Board', url: 'https://www.maavaishnodevi.org/home', kind: 'temple', checkedOn: D },
    { label: 'Shrine Board, yatra registration', url: 'https://www.maavaishnodevi.org/blog/yatra-registration', kind: 'temple', checkedOn: C },
    { label: 'Shrine Board, aarti', url: 'https://www.maavaishnodevi.org/blog/aarti', kind: 'temple', checkedOn: C },
  ],
  sabarimala: [
    {
      label: 'Kerala Tourism event calendar 2026-27',
      url: 'https://www.keralatourism.org/ktadmin/img/file_upload/lowres/digital-event-calendar-2026-27-0c8f278c72.pdf',
      kind: 'government',
      checkedOn: D,
    },
    { label: 'Government of Kerala, Sabarimala press releases', url: 'https://sabarimala.kerala.gov.in/press-release.php', kind: 'government', checkedOn: C },
    { label: 'Pathanamthitta District Administration, press notes', url: 'https://sabariportaldcpta.in/press.php', kind: 'government', checkedOn: C },
    { label: 'Kerala Tourism, Sabarimala rituals', url: 'https://www.keralatourism.org/sabarimala/rituals', kind: 'government', checkedOn: C },
    { label: 'Kerala Police, Sabarimala pilgrim system', url: 'https://keralapolice.gov.in/page/sabarimala-pilgrim-management-system', kind: 'government', checkedOn: C },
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
    { label: 'Kerala Tourism, Guruvayur', url: 'https://www.keralatourism.org/destination/guruvayoor/74/', kind: 'government', checkedOn: C },
    { label: 'Guruvayur Master Plan report (LSGD Kerala)', url: 'https://lsgd.kerala.gov.in/wp-content/uploads/2026/07/Master-Plan-Report-Guruvayur.pdf', kind: 'government', checkedOn: C },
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
  rameswaram: [{ label: 'Tamil Nadu HR&CE, Ramanathaswamy Temple', url: 'https://rameswaramramanathar.hrce.tn.gov.in', kind: 'government', checkedOn: C }],
  meenakshi: [
    { label: 'Tamil Nadu HR&CE, Meenakshi Amman Temple', url: 'https://maduraimeenakshi.hrce.tn.gov.in', kind: 'government', checkedOn: D },
    { label: 'Madurai district, Meenakshi temple', url: 'https://madurai.nic.in/tourist-place/sri-meenakshi-sundareswarar-temple/', kind: 'government', checkedOn: C },
  ],
  srisailam: [
    {
      label: 'The Hans India, 26 Dec 2026 (January 2027 tickets)',
      url: 'https://www.thehansindia.com/news/cities/kurnool/srisailam-tickets-open-for-jan-2027-1155878',
      kind: 'press',
      checkedOn: D,
    },
    { label: 'AP Endowments, Srisailam guidelines', url: 'https://tms.ap.gov.in/SSLBMS/cnt/GeneralInfo', kind: 'government', checkedOn: C },
    { label: 'Incredible India, Srisailam Temple', url: 'https://www.incredibleindia.gov.in/en/andhra-pradesh/kurnool/srisailam-temple', kind: 'government', checkedOn: C },
  ],
  somnath: [
    { label: 'Shree Somnath Trust, FAQ', url: 'https://somnath.org/faq/', kind: 'temple', checkedOn: D },
    { label: 'Shree Somnath Trust, home page notice', url: 'https://somnath.org', kind: 'temple', checkedOn: D },
  ],
  jagannath: [
    { label: 'Odisha Tourism, religious sites advisory', url: 'https://pbdindia.gov.in/religious-sites-advisory', kind: 'government', checkedOn: C },
    { label: 'Incredible India, Sri Jagannath Temple', url: 'https://incredibleindia.gov.in/en/odisha/puri/sri-jagannath-temple', kind: 'government', checkedOn: C },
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
  siddhivinayak: [
    { label: 'Siddhivinayak Temple Trust, schedule', url: 'https://www.siddhivinayak.org/temple-schedule/', kind: 'temple', checkedOn: C },
    { label: 'Siddhivinayak Temple Trust, Gabhara', url: 'https://www.siddhivinayak.org/gabhara/', kind: 'temple', checkedOn: C },
  ],
  dwarka: [
    { label: 'Dwarkadhish Temple, timetable', url: 'https://www.dwarkadhish.org/jagad-mandir/time-table/', kind: 'temple', checkedOn: D },
    { label: 'Devbhumi Dwarka district, how to reach', url: 'https://devbhumidwarka.nic.in/?p=2807', kind: 'government', checkedOn: C },
  ],
  'banke-bihari': [
    { label: 'bihariji.org, festival calendar', url: 'https://bihariji.org/public/festivals.aspx', kind: 'temple', checkedOn: D },
    { label: 'bihariji.org, do’s and don’ts', url: 'https://bihariji.org/public/DonNDonts.aspx', kind: 'temple', checkedOn: D },
    { label: 'bihariji.org, how to visit', url: 'https://bihariji.org/public/visitTemple.aspx', kind: 'temple', checkedOn: C },
    { label: 'bihariji.org, contact page timings', url: 'https://bihariji.org/public/contactUs.aspx', kind: 'temple', checkedOn: C },
    { label: 'bihariji.org, darshan guidance', url: 'https://bihariji.org/public/darshan.aspx', kind: 'temple', checkedOn: C },
  ],
  'khatu-shyam': [
    { label: 'Listed committee site (not confirmed)', url: 'https://shrishyammandir.com', kind: 'listed', checkedOn: D },
    { label: 'Rajasthan Tourism, Khatu Shyam Temple', url: 'https://www.tourism.rajasthan.gov.in/khatu-shyam-temple.html', kind: 'government', checkedOn: C },
  ],
  'kedarnath-badrinath': [
    { label: 'Uttarakhand registration portal', url: 'https://registrationandtouristcare.uk.gov.in', kind: 'government', checkedOn: D },
    {
      label: 'All India Radio, 11 Nov 2026 (Kedarnath winter closing)',
      url: 'https://newsonair.gov.in/kedarnath-and-yamunotri-dhams-to-close-for-winter-today/',
      kind: 'government',
      checkedOn: D,
    },
    { label: 'BKTC, other temples (winter seats)', url: 'https://badrinath-kedarnath.gov.in/other-temples/Other-Temples.aspx', kind: 'government', checkedOn: C },
    { label: 'Garhwal Commissioner, Kedarnath', url: 'https://garhwal.uk.gov.in/kedarnath/', kind: 'government', checkedOn: C },
    { label: 'Uttarakhand portal, Kedarnath details', url: 'https://registrationandtouristcare.uk.gov.in/dham_detail.php?dham=Mw%3D%3D', kind: 'government', checkedOn: C },
  ],
  'golden-temple': [
    { label: 'SGPC sarai portal', url: 'https://www.sgpcsarai.com', kind: 'temple', checkedOn: C },
    { label: 'SGPC, sarai information', url: 'https://sgpc.net/sarai-info/', kind: 'temple', checkedOn: C },
    { label: 'Punjab Tourism, Sri Harmandir Sahib', url: 'https://punjabtourism.punjab.gov.in/sri-harmandir-sahib.php', kind: 'government', checkedOn: C },
    { label: 'SGPC, daily timetable', url: 'https://old.sgpc.net/time_eng.asp', kind: 'temple', checkedOn: D },
    { label: 'SGPC, sarai booking warning', url: 'https://sgpc.net/?p=277', kind: 'temple', checkedOn: D },
  ],
  kamakhya: [
    { label: 'Maa Kamakhya Devalaya', url: 'https://maakamakhya.org', kind: 'temple', checkedOn: C },
    { label: 'Maa Kamakhya Devalaya, festivals', url: 'https://maakamakhya.org/festival', kind: 'temple', checkedOn: C },
  ],
  omkareshwar: [
    { label: 'Shri Omkareshwar Temple Trust, how to reach', url: 'https://shriomkareshwar.org/HowToReach.aspx', kind: 'temple', checkedOn: C },
    { label: 'Shri Omkareshwar Temple Trust, ticket page', url: 'https://shriomkareshwar.org/OnlineTicketBooking.aspx', kind: 'temple', checkedOn: D },
    { label: 'Shri Omkareshwar Temple Trust, FAQ', url: 'https://shriomkareshwar.org/FAQ.aspx', kind: 'temple', checkedOn: D },
  ],
  amarnath: [
    { label: 'Shrine Board, yatra advisory', url: 'https://jksasb.nic.in/Yatra-Advisory.html', kind: 'government', checkedOn: C },
    { label: 'Shrine Board, how to reach', url: 'https://jksasb.nic.in/how_to_reach.html', kind: 'government', checkedOn: C },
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
