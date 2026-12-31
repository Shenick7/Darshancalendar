import type { SourceRef } from './devotee'
import { JAIN_STAY_DRESS } from './staysJain'

/**
 * Trust stays and "what to wear and carry", for every temple on the site.
 *
 * Rules for this file (tests enforce them):
 * - Every line rests on a page published by the temple, its trust or board, or a
 *   government body. No hotels, aggregators, agents, blogs or news reports.
 * - A booking link is given only when it is on the trust's or the government's own
 *   site, and only where we read the page (see BOOKING_HOSTS).
 * - A booking window is written only as the trust publishes it. Where the trust
 *   gives none, we say so instead of guessing.
 * - Where a trust publishes nothing on a topic, the topic is listed in `unpublished`
 *   and the page says so in plain words.
 */

export type StayRunBy = 'trust' | 'government'

export interface TrustStay {
  /** The stay's name as its owner gives it. */
  name: string
  runBy: StayRunBy
  /** One or two short sentences in our own words. */
  detail: string
  /** How far ahead booking opens, as the owner publishes it. Left out when it publishes none. */
  window?: string
  /** The owner's own booking page, when we read it. */
  bookUrl?: string
  source: SourceRef
  /** Other official pages a line in `detail` rests on. */
  moreSources?: SourceRef[]
  /** The page the booking window comes from, when it is not `source`. */
  windowSource?: SourceRef
}

export interface StayWarning {
  text: string
  source: SourceRef
}

export type CarryTopic = 'clothes' | 'phones' | 'bags' | 'footwear' | 'leather' | 'other'

export const CARRY_TOPICS: readonly CarryTopic[] = ['clothes', 'phones', 'bags', 'footwear', 'leather', 'other']

export interface CarryRule {
  topic: CarryTopic
  text: string
  source: SourceRef
}

export interface TempleStayDress {
  templeId: string
  stays: TrustStay[]
  /** Shown when the trust offers no stay we could confirm, or no way to book it online. */
  staysNote?: string
  /** The official page behind a fact in `staysNote`, when it states one. */
  staysNoteSource?: SourceRef
  /** The trust's or government's own warning about fake sites, agents or touts. */
  warning?: StayWarning
  carry: CarryRule[]
  /** Topics on which no official page we read says anything. */
  unpublished: CarryTopic[]
}

/**
 * Hosts a "Book on" link may point to: the trust's own site, a portal its own site
 * names, or a state government body. Each was read for this feature on the date given.
 */
export const BOOKING_HOSTS: Record<string, string> = {
  'ttdevasthanams.ap.gov.in': 'TTD booking portal (Govt of Andhra Pradesh domain)',
  'shrikashivishwanath.org': 'Shri Kashi Vishwanath Temple Trust',
  'online.sai.org.in': 'Shri Saibaba Sansthan Trust booking portal',
  'maavaishnodevi.org': 'Shri Mata Vaishno Devi Shrine Board',
  'www.maavaishnodevi.org': 'Shri Mata Vaishno Devi Shrine Board',
  'www.onlinetdb.com': 'Travancore Devaswom Board portal, linked from the Govt of Kerala Sabarimala site',
  'somnath.org': 'Shree Somnath Trust',
  'www.sgpcsarai.com': 'SGPC sarai portal, the only one sgpc.net names',
  'shriomkareshwar.org': 'Shri Omkareshwar Mandir Trust',
  'booking.gmvn.co.in': 'Garhwal Mandal Vikas Nigam, a Govt of Uttarakhand enterprise',
  'www.srisailadevasthanam.org': 'Srisaila Devasthanam',
  // Jain tirths
  'www.nakodatirth.org': 'Shri Jain Shwetambar Nakoda Parshwanath Tirth trust',
  'www.shreemahaveerji.com': 'Shree Mahaveerji Trust',
  'www.shikharjishaswat.org': 'Shree Digamber Jain Shaswat Teerathraj Sammed Shikhar Trust',
  'www.pawapuritirth.org': 'Shree Jain Swetamber Bhandar Tirth Pawapuri',
  'shravanabelagola.org': 'SDJMIMC Trust, Shri Kshetra Shravanabelagola',
  'shreebadebaba.com': 'Kundalpur kshetra (Bade Baba)',
  'temples.mponline.gov.in': 'Government of Madhya Pradesh temple portal (MPOnline)',
}

const READ = '2026-12-31'
const src = (label: string, url: string, kind: SourceRef['kind'] = 'temple', checkedOn = READ): SourceRef => ({ label, url, kind, checkedOn })

// Shared sources, all read on 31 Dec 2026 unless noted.
const TTD_QUOTA = src(
  'TTD press release: March 2027 darshan and room quota, Dec 2026',
  'https://news.tirumala.org/march-2027-darshan-and-accommodation-quota-details-_-%e0%b0%ae%e0%b0%be%e0%b0%b0%e0%b1%8d%e0%b0%9a%e0%b0%bf-%e0%b0%a8%e0%b1%86%e0%b0%b2-%e0%b0%a6%e0%b0%b0%e0%b1%8d%e0%b0%b6%e0%b0%a8-%e0%b0%ae%e0%b0%b0/',
)
const TTD_ROOMS = src(
  'TTD press release: Tirumala rooms and free lockers, 8 May 2026',
  'https://news.tirumala.org/%E0%B0%A4%E0%B0%BF%E0%B0%B0%E0%B1%81%E0%B0%AE%E0%B0%B2%E0%B0%B2%E0%B1%8B-%E0%B0%AD%E0%B0%95%E0%B1%8D%E0%B0%A4%E0%B1%81%E0%B0%B2%E0%B0%95%E0%B1%81-%E0%B0%B5%E0%B0%BF%E0%B0%B8%E0%B1%8D%E0%B0%A4%E0%B1%83/',
)
const TTD_MIDDLEMEN = src(
  'TTD press release: do not trust middlemen for darshan and rooms, 25 Jun 2026',
  'https://news.tirumala.org/do-not-trust-middlemen-for-darshan-and-accommodation-_-%E0%B0%B6%E0%B1%8D%E0%B0%B0%E0%B1%80%E0%B0%B5%E0%B0%BE%E0%B0%B0%E0%B0%BF-%E0%B0%A6%E0%B0%B0%E0%B1%8D%E0%B0%B6%E0%B0%A8%E0%B0%BE%E0%B0%B2%E0%B1%81/',
)
const TTD_DRESS = src('TTD official site: dress code', 'https://www.tirumala.org/DressCode.aspx')
const TTD_DOS = src('TTD official site: dos and don’ts', 'https://tirumala.org/Dos_Donot.aspx', 'temple', '2026-12-26')
const TTD_DEPOSIT = src(
  'TTD press release: free luggage and phone deposit counters, 16 Jun 2026',
  'https://news.tirumala.org/ttd-sets-new-record-in-luggage-deposit-and-delivery-services-in-april-may-2026-_-%E0%B0%8F%E0%B0%AA%E0%B1%8D%E0%B0%B0%E0%B0%BF%E0%B0%B2%E0%B1%8D-%E0%B0%AE%E0%B1%87-%E0%B0%A8%E0%B1%86%E0%B0%B2/',
)

const KVT_FAQ = src('Shri Kashi Vishwanath Temple Trust: FAQ (PDF)', 'https://www.shrikashivishwanath.org/pdffile/FAQ_SHRI_KASHI_VISHWANTH_TEMPLE_2_0_pdf.pdf')
const KVT_GUEST = src('Shri Kashi Vishwanath Temple Trust: guest houses', 'https://shrikashivishwanath.org/home/guesthouse')
const KVT_MANGALA = src(
  'Shri Kashi Vishwanath Temple Trust: Mangala Aarti booking page',
  'https://shrikashivishwanath.org/frontend/home/poojadetail/c1M2MS9DUG1ydzZQVVFqT0w0SVNydz09',
)

const MP_BHASM = src('Madhya Pradesh Tourism Board: Bhasm Aarti at Mahakaleshwar', 'https://www.mptourism.com/bhasm-aarti-at-mahakaleshwar-and-ujjain.html', 'government')
const MP_UJJAIN = src('Madhya Pradesh Tourism Board: Ujjain', 'https://www.mptourism.com/destination-ujjain.php', 'government')

const SAI_STAY = src('Shri Saibaba Sansthan Trust: accommodation guide', 'https://sai.org.in/en/node/26')
const SAI_PORTAL_FAQ = src('Shri Saibaba Sansthan Trust: booking portal FAQ', 'https://online.sai.org.in/app/footer/FAQs.html')
const SAI_FAQ = src('Shri Saibaba Sansthan Trust: FAQ', 'https://sai.org.in/en/faq')
const SAI_PRASAD = src('Shri Saibaba Sansthan Trust: Shri Sai Prasadalaya', 'https://sai.org.in/en/node/5930')

const VD_TRAVEL = src('Shri Mata Vaishno Devi Shrine Board: travel services', 'https://maavaishnodevi.org/causes/travel')
const VD_MUST = src('Shrine Board: important information (legacy site)', 'https://legacy.maavaishnodevi.org/mustknow.aspx')
const VD_FREE = src('Shrine Board: free accommodation (legacy site)', 'https://legacy.maavaishnodevi.org/free_acc.aspx')
const VD_FAQ = src('Shrine Board: general information (FAQ)', 'https://maavaishnodevi.org/faq')
const VD_TRACK = src('Shrine Board: do’s and don’ts on the track (legacy site)', 'https://legacy.maavaishnodevi.org/while-on-track.aspx')
const VD_DOS = src('Shrine Board: do’s and don’ts', 'https://www.maavaishnodevi.org/blog/dos-donts')
const VD_II = src(
  'Incredible India (Ministry of Tourism): Vaishno Devi yatra',
  'https://www.incredibleindia.gov.in/en/jammu-and-kashmir/jammu/vaishno-devi-yatra-a-spiritual-journey-from-jammu',
  'government',
)

const SB_FAC = src('Government of Kerala Sabarimala site: pilgrim facilities', 'https://sabarimala.kerala.gov.in/pilgrim-facilities.php', 'government')
const SB_DOS = src('Government of Kerala Sabarimala site: dos and don’ts', 'https://sabarimala.kerala.gov.in/do-dont', 'government')
const SB_RIT = src('Kerala Tourism (Govt of Kerala): Sabarimala rituals', 'https://www.keralatourism.org/sabarimala/rituals', 'government')
const SB_PORTAL = src('District Administration Pathanamthitta: Sabari Portal', 'https://sabariportaldcpta.in/about.php', 'government')

const SOM_FAQ = src('Shree Somnath Trust: FAQs', 'https://somnath.org/faq/')
const SOM_FAC = src('Shree Somnath Trust: pilgrim facilities', 'https://somnath.org/pilgrim-facilities')
const SOM_BOOK = src('Shree Somnath Trust: online room booking', 'https://somnath.org/guesthouse/guesthouse-booking-new/')
const SOM_SOCIAL = src('Shree Somnath Trust: social activities', 'https://somnath.org/social-activities/')

const PURI_ADV = src(
  'Odisha Tourism religious sites advisory, on the Pravasi Bharatiya Divas 2025 site (Govt of India)',
  'https://pbdindia.gov.in/religious-sites-advisory',
  'government',
)
const PURI_RTI = src(
  'RTI Odisha portal: Shree Jagannath Temple Administration RTI manual',
  'https://rtiodisha.gov.in/Pages/printAllManual/office_id:132/lang:',
  'government',
)

const TN_RAMESWARAM = src('Tamil Nadu Tourism: Rameswaram Temple', 'https://tamilnadutourism.tn.gov.in/destinations/rameswaram-temple', 'government')
const TN_MADURAI = src('Tamil Nadu Tourism: Meenakshi Amman Temple', 'https://tamilnadutourism.tn.gov.in/destinations/meenakshi-amman-temple', 'government')
const TN_HRCE = src('Government of Tamil Nadu: HR&CE Policy Note 2024-25', 'https://cms.tn.gov.in/cms_migrated/document/docfiles/hrce_e_pn_2024_25.pdf', 'government')

const KT_PADMA = src(
  'Kerala Tourism (Govt of Kerala): Sree Padmanabhaswamy Temple',
  'https://www.keralatourism.org/destination/padmanabha-swamy-temple-thiruvananthapuram/13/',
  'government',
)
const KT_CHAITHRAM = src('Kerala Tourism (Govt of Kerala): Hotel Chaithram (KTDC)', 'https://www.keralatourism.org/hotels/hotel-chaithram-ktdc/3272', 'government')
const KT_GURU = src(
  'Kerala Tourism (Govt of Kerala): Guruvayur dress code FAQ',
  'https://www.keralatourism.org/faq/is-there-any-dress-code-for-guruvayur-temple',
  'government',
)
const II_GURU = src(
  'Incredible India (Ministry of Tourism): Guruvayur Sri Krishna Temple',
  'https://www.incredibleindia.gov.in/en/kerala/thrissur/guruvayur-sri-krishna-temple',
  'government',
)

const SV_HOME = src('Shree Siddhivinayak Ganapati Temple Trust: home page notices', 'https://www.siddhivinayak.org/')

const UK_REG = src('Uttarakhand Tourism Development Board: Char Dham registration portal', 'https://registrationandtouristcare.uk.gov.in/', 'government')
const GARHWAL = src('Office of the Commissioner Garhwal, Govt of Uttarakhand: Kedarnath', 'https://garhwal.uk.gov.in/kedarnath/', 'government')
const GMVN = src('Garhwal Mandal Vikas Nigam (Govt of Uttarakhand): Kedarnath', 'https://www.gmvnonline.com/kedarnath-destination', 'government')

const SGPC_SARAI = src('SGPC official site: sarai room booking information', 'https://sgpc.net/sarai-info/')
const SGPC_OLD = src('SGPC official site (old): sarai booking', 'https://old.sgpc.net/sarai-booking/index.asp')
const SGPC_REHAT = src('SGPC: Sikh Rehat Maryada, Article V', 'https://old.sgpc.net/rehat_maryada/section_three_chap_four.htm')
const PB_GT = src('Punjab Tourism (Govt of Punjab): Sri Harmandir Sahib', 'https://punjabtourism.punjab.gov.in/sri-harmandir-sahib.php', 'government')
const AMRITSAR = src('Amritsar district administration: Sri Harmandir Sahib', 'https://amritsar.nic.in/tourist-place/sri-harmandir-sahib/', 'government')

const KAM_HOME = src('Maa Kamakhya Devalaya: home page notices', 'https://maakamakhya.org/index')
const KAM_CONTACT = src('Maa Kamakhya Devalaya: contact us', 'https://maakamakhya.org/contact')
const ASSAM_LODGES = src('Assam Tourism Development Corporation: tourist lodges', 'https://tourismcorporation.assam.gov.in/taxonomy/term/5602', 'government')

const DW_SAMITI = src('Shree Dwarkadhish Devasthan Samiti: administration', 'https://www.dwarkadhish.org/uncategorized/devasthan-samiti/')
const BB_DOS = src('Shri Banke Bihari Mandir: do’s and don’ts', 'https://bihariji.org/public/DonNDonts.aspx')

const SS_GUIDE = src(
  'AP Endowments temple portal: Srisailam Devasthanam visitor guidelines',
  'https://tms.ap.gov.in/SSLBMS/cnt/GeneralInfo',
  'government',
)
const SS_HOME = src('Srisaila Devasthanam official website', 'https://www.srisailadevasthanam.org/en-in/')

const OM_FAQ = src('Shri Omkareshwar Mandir Trust: FAQ', 'https://shriomkareshwar.org/FAQ.aspx')
const OM_RULES = src('Shri Omkareshwar Mandir Trust: rules and policies', 'https://shriomkareshwar.org/Rules.aspx')
const OM_VISHRAM = src('Shri Omkareshwar Mandir Trust: Shreeji Vishramalaya', 'https://shriomkareshwar.org/Vishramalaya.aspx')

const AM_ADVISORY = src('Shri Amarnathji Shrine Board: health advisory', 'https://jksasb.nic.in/Yatra-Advisory.html', 'government')
const AM_TIPS = src('Shri Amarnathji Shrine Board: useful information and tips', 'https://www.jksasb.nic.in/information_tips.html', 'government')
const AM_OTHER = src('Shri Amarnathji Shrine Board: other services', 'https://jksasb.nic.in/Other-Services.html', 'government')

const AY_DISTRICT = src('District Ayodhya (Govt of UP): accommodation list', 'https://ayodhya.nic.in/accommodation/', 'government')

const HINDU_SIKH_STAY_DRESS: TempleStayDress[] = [
  {
    templeId: 'tirumala',
    stays: [
      {
        name: 'TTD rooms in Tirumala and Tirupati',
        runBy: 'trust',
        detail:
          'About 7,800 rooms in Tirumala, and families come first. Single persons and unmarried couples are not given rooms there. Rooms can also be taken in person at the CRO counter with your Aadhaar and phone number.',
        window:
          'Released online in TTD’s monthly quota, about three months ahead. TTD’s December 2026 notice put the March 2027 rooms out at 3:00 PM on the 24th.',
        bookUrl: 'https://ttdevasthanams.ap.gov.in',
        source: TTD_ROOMS,
        windowSource: TTD_QUOTA,
      },
      {
        name: 'Free halls (PAC-1, PAC-2, PAC-3, PAC-5, Padmanabha Nilayam)',
        runBy: 'trust',
        detail: 'Free halls with 9,336 free lockers, hot-water baths and blankets, for pilgrims without a room. Register your Aadhaar and phone number to use a locker.',
        source: TTD_ROOMS,
      },
    ],
    warning: {
      text: 'TTD warns against middlemen who promise darshan or rooms. Report them on TTD’s toll-free line 155257.',
      source: TTD_MIDDLEMEN,
    },
    carry: [
      {
        topic: 'clothes',
        text: 'For sevas, break darshan and the ₹300 and ₹50 darshans: men wear a dhoti or pyjama with an upper cloth; women a saree or half-saree with blouse, or churidar with pyjama and upper cloth.',
        source: TTD_DRESS,
      },
      { topic: 'clothes', text: 'No helmets, caps, turbans or hats inside the temple.', source: TTD_DOS },
      {
        topic: 'phones',
        text: 'Leave phones at TTD’s free deposit counters in the queue complexes, near Kalyanakatta and at the footpaths. Keep the receipt to collect them.',
        source: TTD_DEPOSIT,
      },
      { topic: 'bags', text: 'Bags go to the same free TTD deposit counters. Use only official TTD counters.', source: TTD_DEPOSIT },
      { topic: 'footwear', text: 'No footwear in or around the temple.', source: TTD_DOS },
    ],
    unpublished: ['leather'],
  },
  {
    templeId: 'ayodhya',
    stays: [],
    staysNote:
      'The Trust lists no rooms on its site. The district’s own accommodation list names five dharamshalas, including a Jain Dharmshala, but does not say who runs them. Call ahead before you pay anyone.',
    staysNoteSource: AY_DISTRICT,
    carry: [],
    unpublished: ['clothes', 'phones', 'bags', 'footwear', 'leather'],
  },
  {
    templeId: 'kashi',
    stays: [
      {
        name: 'Ganga Darshan guest house and Southern Grand guest house',
        runBy: 'trust',
        detail:
          'The Trust says both are its own property, run under its supervision. Ganga Darshan has a ground-floor Prasadam restaurant with a veg thali, no onion and no garlic.',
        bookUrl: 'https://shrikashivishwanath.org/home/guesthouse',
        source: KVT_GUEST,
      },
    ],
    staysNote: 'The Trust’s pages do not say how far ahead its guest houses can be booked.',
    carry: [
      { topic: 'clothes', text: 'No dress code, says the Trust’s FAQ. Decent clothes are advised.', source: KVT_FAQ },
      { topic: 'phones', text: 'Mobile phones, all other gadgets and pens are not allowed inside the temple premises.', source: KVT_FAQ },
      {
        topic: 'bags',
        text: 'Use the free lockers at Mandir Chauk, YSK-1, YSK-2, YSK-3 or the Help Desk near Gate 4.',
        source: KVT_FAQ,
      },
      { topic: 'other', text: 'Mangala Aarti ticket holders carry an identity card with the printed ticket.', source: KVT_MANGALA },
    ],
    unpublished: ['footwear', 'leather'],
  },
  {
    templeId: 'mahakal',
    stays: [
      {
        name: 'MP Tourism hotels in Ujjain',
        runBy: 'government',
        detail: 'MP Tourism lists its own stays in Ujjain, including MPT Samrat Vikramaditya The Heritage. The temple’s Annakshetra serves free satvik meals every day.',
        source: MP_UJJAIN,
      },
    ],
    staysNote: 'We could not read a room-booking page on the temple committee’s own site.',
    carry: [
      { topic: 'clothes', text: 'For worship at the inner sanctum, men wear a dhoti and women a saree.', source: MP_BHASM },
      { topic: 'phones', text: 'Mobiles and cameras are not allowed inside the temple premises.', source: MP_BHASM },
      { topic: 'bags', text: 'Leave gadgets in the locker room before you enter.', source: MP_BHASM },
    ],
    unpublished: ['footwear', 'leather'],
  },
  {
    templeId: 'shirdi',
    stays: [
      {
        name: 'Sansthan guest houses (Sai Ashram, Dwarawati, New Bhakta Niwas and others)',
        runBy: 'trust',
        detail:
          'Sai Ashram alone has 1,536 rooms. Spot rooms at each building’s counter go first come, first served. Bring a photocopy of your Aadhaar if you booked online.',
        window: 'Up to 30 days ahead, including the same day. The portal does not give a release time.',
        bookUrl: 'https://online.sai.org.in',
        source: SAI_STAY,
        windowSource: SAI_PORTAL_FAQ,
      },
      {
        name: 'Shri Sai Prasadalaya',
        runBy: 'trust',
        detail: 'Free meals, first offered to Baba, from 10:00 AM to 10:00 PM. The ground-floor hall is free.',
        source: SAI_PRASAD,
      },
    ],
    staysNote: 'A cancelled room gives no refund, and a booking cannot be moved to another person or date.',
    staysNoteSource: SAI_PORTAL_FAQ,
    warning: {
      text: 'The Sansthan has not authorised any agency or person to book its rooms. Book only on online.sai.org.in or the Sansthan’s own app.',
      source: SAI_FAQ,
    },
    carry: [
      { topic: 'bags', text: 'Sansthan lockers are available for a small charge.', source: SAI_FAQ },
      { topic: 'other', text: 'Drinking, smoking, tobacco and gutkha are banned in Sansthan rooms and across its premises.', source: SAI_STAY },
    ],
    unpublished: ['clothes', 'phones', 'footwear', 'leather'],
  },
  {
    templeId: 'vaishno-devi',
    stays: [
      {
        name: 'Shrine Board rooms and dormitories',
        runBy: 'trust',
        detail:
          'At Jammu, Katra, Adhkuwari, Sanjichhat and Bhawan. Book on the Shrine Board’s site or at its counter in Katra, where you show your Aadhaar. Cancel online and 70% is refunded.',
        bookUrl: 'https://www.maavaishnodevi.org',
        source: VD_TRAVEL,
        moreSources: [VD_MUST],
      },
      {
        name: 'Free halls at Adhkuwari, Sanjichhat and Bhawan',
        runBy: 'trust',
        detail: 'First come, first served. In heavy rush, free space opens at the Niharika complex with free blankets.',
        source: VD_FREE,
      },
    ],
    staysNote: 'The Shrine Board’s pages do not say how far ahead rooms can be booked.',
    warning: {
      text: 'The Shrine Board has not authorised any travel agent or tour operator to book for it, and is not responsible for bookings made through them.',
      source: VD_MUST,
    },
    carry: [
      { topic: 'clothes', text: 'No set dress code, but avoid short or revealing clothes. Carry one or two spare garments for the season.', source: VD_FAQ },
      { topic: 'phones', text: 'Video cameras and other electronic equipment are not allowed beyond the Banganga check post.', source: VD_II },
      { topic: 'bags', text: 'Carry water, light snacks, your medicines, ID and the yatra card.', source: VD_DOS },
      {
        topic: 'other',
        text: 'Liquor, non-veg food, smoking, tobacco, betel leaves, playing cards and flammable or sharp items are banned on the track.',
        source: VD_TRACK,
      },
    ],
    unpublished: ['footwear', 'leather'],
  },
  {
    templeId: 'sabarimala',
    stays: [
      {
        name: 'Devaswom rooms at Sabarimala',
        runBy: 'trust',
        detail: '565 rooms in classes A to K. Class A is ₹250 for 12 hours. Reserve ahead on the Travancore Devaswom Board’s online portal.',
        bookUrl: 'https://www.onlinetdb.com/',
        source: SB_FAC,
      },
      {
        name: 'Halting places (idathavalams) and annadanam',
        runBy: 'government',
        detail: '25 halting places in Pathanamthitta district, open 24 hours, with beds, food, water and toilets. Free annadanam at the Sannidhanam, Pamba and Nilakkal.',
        source: SB_FAC,
      },
    ],
    staysNote: 'The Government of Kerala page does not say when room booking opens.',
    carry: [
      { topic: 'clothes', text: 'Pilgrims under the 41-day vratham dress in black.', source: SB_RIT },
      { topic: 'phones', text: 'Mobile phones are not to be used in the temple premises.', source: SB_DOS },
      { topic: 'bags', text: 'You and your bags are checked before the 18 steps. Only pilgrims with an irumudi may climb them.', source: SB_DOS },
      { topic: 'other', text: 'Plastic is banned at the Sannidhanam, Pamba and Nilakkal by Kerala High Court order.', source: SB_PORTAL },
      { topic: 'other', text: 'No smoking, alcohol, weapons or crackers. Cooking gas and stoves are not allowed at the Sannidhanam.', source: SB_DOS },
    ],
    unpublished: ['footwear', 'leather'],
  },
  {
    templeId: 'somnath',
    stays: [
      {
        name: 'Sagar Darshan, Lilavati and Maheshwari guest houses',
        runBy: 'trust',
        detail:
          'The Trust runs these and more, over 200 rooms in all, plus a budget dormitory. Book online or at the Trust’s offices in Ahmedabad and Somnath. Check-in 11 AM, check-out 10 AM.',
        bookUrl: 'https://somnath.org/guesthouse/guesthouse-booking-new/',
        source: SOM_BOOK,
        moreSources: [SOM_FAC, SOM_FAQ],
      },
      {
        name: 'Trust dormitory and free meals',
        runBy: 'trust',
        detail: 'Dormitory beds: non-AC ₹90 and AC ₹200 a person, plus a deposit. The Trust serves free meals twice a day.',
        source: SOM_FAC,
      },
    ],
    staysNote: 'The Trust’s pages do not say how far ahead rooms can be booked.',
    warning: {
      text: 'The Trust takes no bookings or payments on private numbers, WhatsApp or UPI. It says fake booking chats and calls have used its name.',
      source: SOM_BOOK,
    },
    carry: [
      { topic: 'clothes', text: 'Sarees, dhotis, trousers, T-shirts and skirts are fine. Mini skirts and disrespectful clothes are not allowed.', source: SOM_FAQ },
      { topic: 'phones', text: 'No phones, cameras or other electronics inside, and no photography.', source: SOM_FAQ },
      { topic: 'footwear', text: 'Footwear comes off before you enter.', source: SOM_FAQ },
      { topic: 'other', text: 'The Trust has made Somnath a plastic-free zone.', source: SOM_SOCIAL },
      { topic: 'other', text: 'Smoking is banned near the temple at all times.', source: SOM_FAQ },
    ],
    unpublished: ['bags', 'leather'],
  },
  {
    templeId: 'jagannath',
    stays: [],
    staysNote:
      'We could not open a room-booking page on the Temple Administration’s site. Its RTI manual lists information centres in Puri and Bhubaneswar for accommodation questions. Helpline: 06752-222001.',
    staysNoteSource: PURI_RTI,
    carry: [
      { topic: 'clothes', text: 'Bathe and wear clean clothes before you enter the shrine.', source: PURI_ADV },
      { topic: 'phones', text: 'Do not carry mobile phones or electronic gadgets.', source: PURI_ADV },
      { topic: 'bags', text: 'Do not carry umbrellas or cooked food from outside.', source: PURI_ADV },
      { topic: 'footwear', text: 'No footwear in or around the temple.', source: PURI_ADV },
      { topic: 'leather', text: 'No leather items in or around the temple.', source: PURI_ADV },
      { topic: 'other', text: 'The advisory notes that non-Hindus are not allowed inside.', source: PURI_ADV },
    ],
    unpublished: [],
  },
  {
    templeId: 'rameswaram',
    stays: [
      {
        name: 'Hotel Tamilnadu, Rameswaram',
        runBy: 'government',
        detail: 'Tamil Nadu Tourism’s own hotel, on Olaikaddu Road. Tourism toll-free line: 1800-425-31111.',
        source: TN_RAMESWARAM,
      },
    ],
    staysNote: 'The temple’s HR&CE site lists no rooms that we could read.',
    carry: [],
    unpublished: ['clothes', 'phones', 'bags', 'footwear', 'leather'],
  },
  {
    templeId: 'meenakshi',
    stays: [
      {
        name: 'Hotel Tamilnadu Madurai-1 and Madurai-2',
        runBy: 'government',
        detail: 'Tamil Nadu Tourism’s own hotels: Madurai-1 on West Veli Street near Periyar Bus Stand, Madurai-2 on Alagar Kovil Main Road.',
        source: TN_MADURAI,
      },
      {
        name: 'Temple annadhanam',
        runBy: 'government',
        detail: 'Free meals through the day under the HR&CE scheme. A pilgrim rest house was being built, says the 2024-25 policy note; ask at the temple if it is open.',
        source: TN_HRCE,
      },
    ],
    carry: [],
    unpublished: ['clothes', 'phones', 'bags', 'footwear', 'leather'],
  },
  {
    templeId: 'padmanabhaswamy',
    stays: [
      {
        name: 'Hotel Chaithram (KTDC), Thampanoor',
        runBy: 'government',
        detail: 'Run by the Kerala Tourism Development Corporation, about 1 km from the temple.',
        source: KT_CHAITHRAM,
      },
    ],
    staysNote: 'The temple’s site lists no rooms that we could read.',
    carry: [
      { topic: 'clothes', text: 'Men: mundu or dhoti down to the heels, and no shirt. Women: sari, set-mundu, skirt and blouse, or half-sari.', source: KT_PADMA },
      { topic: 'clothes', text: 'A dhoti over trousers or churidar is allowed, and dhotis can be rented at the entrance.', source: KT_PADMA },
      { topic: 'other', text: 'Entry is for Hindus only.', source: KT_PADMA },
    ],
    unpublished: ['phones', 'bags', 'footwear', 'leather'],
  },
  {
    templeId: 'guruvayur',
    stays: [
      {
        name: 'Devaswom accommodation and annadanam halls',
        runBy: 'trust',
        detail: 'Incredible India lists Devaswom rooms and annadanam dining halls among the temple’s services.',
        source: II_GURU,
      },
    ],
    staysNote: 'We could not read a room-booking page on guruvayurdevaswom.in. Ask the Devaswom before you pay any site that uses the temple’s name.',
    carry: [
      { topic: 'clothes', text: 'Men: plain white or cream dhoti, no shirt. Women: sari, skirt with blouse, or churidar.', source: KT_GURU },
      { topic: 'clothes', text: 'Not allowed: shirts, trousers, vests, pyjamas, lungis (printed dhotis) and jeans.', source: KT_GURU },
      { topic: 'footwear', text: 'No footwear inside.', source: KT_GURU },
    ],
    unpublished: ['phones', 'bags', 'leather'],
  },
  {
    templeId: 'siddhivinayak',
    stays: [],
    staysNote: 'The Trust offers no rooms on its site.',
    carry: [
      { topic: 'clothes', text: 'Wear traditional clothes. Revealing, indecent or offensive clothing is not allowed.', source: SV_HOME },
      { topic: 'phones', text: 'Switch off your mobile phone before you enter.', source: SV_HOME },
      { topic: 'footwear', text: 'Leave footwear at the stand outside the entrance.', source: SV_HOME },
    ],
    unpublished: ['bags', 'leather'],
  },
  {
    templeId: 'kedarnath-badrinath',
    stays: [
      {
        name: 'GMVN tourist rest houses',
        runBy: 'government',
        detail: 'On the Kedarnath route at Rampur, Sonprayag, Syalsour, Gaurikund, Bheembali and Jangalchatti. GMVN helpline: 0135-6913000.',
        window: 'GMVN’s page says booking is open up to 31 March 2027.',
        bookUrl: 'https://booking.gmvn.co.in',
        source: GMVN,
      },
      {
        name: 'Temple committee rest houses',
        runBy: 'trust',
        detail: 'Garhwal’s commissioner office lists temple committee rest houses at Kedarnath, alongside GMVN rest houses and dharamshalas.',
        source: GARHWAL,
      },
    ],
    staysNote: 'We found no room booking on the temple committee’s own site. The state registration portal links to GMVN for stays.',
    staysNoteSource: UK_REG,
    carry: [
      { topic: 'clothes', text: 'Pack warm clothes: jacket, shawl and gloves. Woollens are advised even in season.', source: UK_REG },
      { topic: 'other', text: 'Carry your registration certificate and a photo ID to every checkpoint. No alcohol or tobacco on the yatra.', source: UK_REG },
    ],
    unpublished: ['phones', 'bags', 'footwear', 'leather'],
  },
  {
    templeId: 'golden-temple',
    stays: [
      {
        name: 'SGPC sarais (Saragarhi Niwas, Guru Ram Das Niwas and others)',
        runBy: 'trust',
        detail:
          'Register with a valid email and mobile number, then book. Rooms go first come, first served. Sri Guru Ram Das Niwas has no room charge, with a refundable ₹100 security.',
        bookUrl: 'https://www.sgpcsarai.com/',
        source: SGPC_SARAI,
      },
      {
        name: 'Guru Ka Langar',
        runBy: 'trust',
        detail: 'Free vegetarian meals for everyone, round the clock.',
        source: AMRITSAR,
      },
    ],
    staysNote: 'SGPC does not say how far ahead rooms can be booked.',
    warning: {
      text: 'SGPC warns that fake sites take money for Saragarhi Niwas rooms. It never asks for a 50% advance, and you should not pay by QR code, a mobile number or any other site.',
      source: SGPC_SARAI,
    },
    carry: [
      { topic: 'clothes', text: 'Cover your head before you enter. A scarf is given if you have none.', source: PB_GT },
      { topic: 'footwear', text: 'Take off your shoes at the entrance, and wash your feet.', source: SGPC_REHAT },
      { topic: 'bags', text: 'Mata Ganga Ji Niwas has 300 lockers (₹20).', source: SGPC_OLD },
      { topic: 'other', text: 'Do not carry tobacco or any other intoxicant.', source: SGPC_REHAT },
    ],
    unpublished: ['phones', 'leather'],
  },
  {
    templeId: 'kamakhya',
    stays: [
      {
        name: 'Prashanti Tourist Lodge, Guwahati',
        runBy: 'government',
        detail: 'Run by the Assam Tourism Development Corporation.',
        source: ASSAM_LODGES,
      },
    ],
    staysNote: 'The Devalaya’s accommodation link gives no details yet. Ask the Doloi’s office on 0361-2734654.',
    staysNoteSource: KAM_CONTACT,
    warning: {
      text: 'The Devalaya says no app or outside website is authorised to book its pujas. Deal with it directly.',
      source: KAM_HOME,
    },
    carry: [
      { topic: 'footwear', text: 'Footwear is not allowed past the Main Entrance.', source: KAM_HOME },
      { topic: 'other', text: 'No tobacco anywhere on Nilachal Hill or in the temple complex.', source: KAM_HOME },
    ],
    unpublished: ['clothes', 'phones', 'bags', 'leather'],
  },
  {
    templeId: 'khatu-shyam',
    stays: [],
    staysNote: 'The temple committee lists no rooms on any official page we could read.',
    carry: [],
    unpublished: ['clothes', 'phones', 'bags', 'footwear', 'leather'],
  },
  {
    templeId: 'dwarka',
    stays: [
      {
        name: 'Devasthan Samiti Vishranti Gruh (rest house)',
        runBy: 'trust',
        detail: 'The Samiti funds a rest house and a dining hall (Bhojnalaya). Its site has no online room booking.',
        source: DW_SAMITI,
      },
    ],
    carry: [],
    unpublished: ['clothes', 'phones', 'bags', 'footwear', 'leather'],
  },
  {
    templeId: 'banke-bihari',
    stays: [],
    staysNote: 'The temple lists no rooms on its site.',
    carry: [
      { topic: 'clothes', text: 'Bathe and wear clean clothes before entering.', source: BB_DOS },
      { topic: 'phones', text: 'Do not carry mobile phones, electronic gadgets or umbrellas.', source: BB_DOS },
      { topic: 'footwear', text: 'No footwear in or around the temple.', source: BB_DOS },
      { topic: 'leather', text: 'No leather items in or around the temple.', source: BB_DOS },
    ],
    unpublished: ['bags'],
  },
  {
    templeId: 'srisailam',
    stays: [
      {
        name: 'Devasthanam accommodation',
        runBy: 'trust',
        detail: 'The Devasthanam takes room bookings on its own website. Its guidelines advise booking travel and stay well ahead.',
        bookUrl: 'https://www.srisailadevasthanam.org/en-in/',
        source: SS_HOME,
        moreSources: [SS_GUIDE],
      },
    ],
    staysNote: 'The Devasthanam’s pages do not say how far ahead rooms can be booked.',
    carry: [
      { topic: 'clothes', text: 'Bathe and wear clean clothes. No helmets, caps, turbans or hats on the premises.', source: SS_GUIDE },
      { topic: 'other', text: 'No weapons inside. No smoking, alcohol or non-vegetarian food anywhere in the kshetram.', source: SS_GUIDE },
    ],
    unpublished: ['phones', 'bags', 'footwear', 'leather'],
  },
  {
    templeId: 'omkareshwar',
    stays: [
      {
        name: 'Shreeji Vishramalaya',
        runBy: 'trust',
        detail: 'A shared hall with 25 beds in the Prasadalaya premises, about 1 km from the temple, ₹100 a person for 24 hours, for up to 3 days. Families, women and the elderly come first.',
        window: 'Booked online a day ahead.',
        bookUrl: 'https://shriomkareshwar.org/Vishramalaya.aspx',
        source: OM_VISHRAM,
        moreSources: [OM_RULES],
      },
    ],
    carry: [
      { topic: 'clothes', text: 'No official dress code. The trust suggests simple, modest clothes.', source: OM_FAQ },
      { topic: 'other', text: 'Do not touch the Shivling. Normal rules may not apply on Shivratri, in Shravan and at fairs.', source: OM_RULES },
    ],
    unpublished: ['phones', 'bags', 'footwear', 'leather'],
  },
  {
    templeId: 'amarnath',
    stays: [
      {
        name: 'Yatra camp tents',
        runBy: 'government',
        detail: 'Tents can be rented at the yatra camps, including Baltal, Nunwan, Sheshnag and Panchtarni. Free langars run across the yatra area.',
        source: AM_OTHER,
      },
    ],
    staysNote: 'The Shrine Board’s pages do not say how to book tents ahead.',
    carry: [
      { topic: 'clothes', text: 'Women are advised not to trek in a saree; salwar kameez, pant-shirt or a track suit is advised. Never go without woollens.', source: AM_ADVISORY },
      { topic: 'footwear', text: 'Wear laced trekking shoes, not slippers.', source: AM_ADVISORY },
      { topic: 'bags', text: 'Polythene is banned in Jammu and Kashmir. Carry back bottles and waste.', source: AM_TIPS },
      { topic: 'other', text: 'No alcohol, caffeinated drinks or smoking on the yatra.', source: AM_TIPS },
    ],
    unpublished: ['phones', 'leather'],
  },
]

export const STAY_DRESS: TempleStayDress[] = [...HINDU_SIKH_STAY_DRESS, ...JAIN_STAY_DRESS]

export function stayDressFor(templeId: string): TempleStayDress | undefined {
  return STAY_DRESS.find((entry) => entry.templeId === templeId)
}

/** Every distinct source behind a temple's entry, for "what changed" and audits. */
export function stayDressSources(entry: TempleStayDress): SourceRef[] {
  const all = [
    ...entry.stays.flatMap((s) => [s.source, ...(s.moreSources ?? []), ...(s.windowSource ? [s.windowSource] : [])]),
    ...(entry.staysNoteSource ? [entry.staysNoteSource] : []),     ...entry.carry.map((c) => c.source),
    ...(entry.warning ? [entry.warning.source] : []),
  ]
  return all.filter((s, i) => all.findIndex((x) => x.url === s.url) === i)
}
