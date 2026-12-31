import type { SourceRef } from './devotee'
import type { TempleStayDress } from './stays'

/**
 * Trust stays and "what to wear and carry" for the Jain tirths. Same rules as stays.ts:
 * official pages only, booking links only on the trust's or government's own site,
 * and every gap said out loud. Facts come from the tirths' own pages and government
 * pages read on 31 Dec 2026 for the Jain tirths section.
 */
const READ = '2026-12-31'
const src = (label: string, url: string, kind: SourceRef['kind'] = 'temple'): SourceRef => ({ label, url, kind, checkedOn: READ })

const SAKP_PALITANA = src('Sheth Anandji Kalyanji Pedhi: Shatrunjaya (Palitana) tirth page', 'https://anandjikalyanjipedhi.org/tirth/shatrunjaya-palitana/')
const SAKP_TARANGA = src('Sheth Anandji Kalyanji Pedhi: Tarangaji tirth page', 'https://anandjikalyanjipedhi.org/tirth/tarangaji-tirth/')
const GIRNAR = src('Gujarat Tourism: Girnar Hill', 'https://gujarattourism.com/saurashtra/junagadh/girnar-hill.html', 'government')
const PATAN_STAY = src('Patan District Administration: accommodation list', 'https://patan.nic.in/accommodation/', 'government')
const MAHUDI = src('Gujarat Tourism: Mahudi Jain Temple', 'https://gujarattourism.com/central-zone/gandhinagar/mahudi-jain-temple.html', 'government')
const RANAKPUR_II = src('Incredible India (Ministry of Tourism): Ranakpur Jain Temple', 'https://www.incredibleindia.gov.in/en/rajasthan/udaipur/must-visit-ranakpur-jain-temple', 'government')
const DILWARA = src('kppedhi.org (names Seth Kalyanji Parmanandji Pedhi, Sirohi): Dilwara Jain Temple', 'https://kppedhi.org/dilwara-jain-temple-mount-abu-sirohi/')
const DILWARA_II = src('Incredible India (Ministry of Tourism): Dilwara Jain Temples', 'https://www.incredibleindia.gov.in/en/rajasthan/mount-abu/dilwara-jain-temples', 'government')
const NAKODA_FAQ = src('Nakoda Parshwanath Tirth trust: FAQ (rooms, bhojanshala, groups)', 'https://www.nakodatirth.org/faq.html')
const LODURVA = src('Devasthan Department, Govt of Rajasthan: Sahasrafana Chintamani Parshwanath, Ludharva', 'https://devasthan.rajasthan.gov.in/images/Jaisalmer/sahasrafanachintamani.htm', 'government')
const MAHAVIRJI_DS = src('Shree Mahaveerji Trust: dharamshalas list', 'https://www.shreemahaveerji.com/dharmshalas')
const MAHAVIRJI_BOOK = src('Shree Mahaveerji Trust: booking and cancellation steps', 'https://www.shreemahaveerji.com/bookingAndCancelation')
const MAHAVIRJI_REFUND = src('Shree Mahaveerji Trust: refund and cancellation rules', 'https://www.shreemahaveerji.com/refundAndCancellation')
const MAHAVIRJI_FOOD = src('Shree Mahaveerji Trust: food facility', 'https://www.shreemahaveerji.com/foodFacility')
const SHIKHARJI = src('Shree Digamber Jain Shaswat Teerathraj Sammed Shikhar Trust: home page', 'https://www.shikharjishaswat.org/')
const SHIKHARJI_PIB = src('PIB, Ministry of Environment: Sammed Shikharji Parvat Kshetra, 5 Jan 2023', 'https://pib.gov.in/PressReleasePage.aspx?PRID=1888910', 'government')
const PAWAPURI_PLAN = src('Shree Jain Swetamber Bhandar Tirth Pawapuri: plan your visit', 'https://www.pawapuritirth.org/plan-your-visit.html')
const PAWAPURI_ROOMS = src('Shree Jain Swetamber Bhandar Tirth Pawapuri: room booking', 'https://www.pawapuritirth.org/room-booking.html')
const KUNDALPUR_BIHAR = src('Bihar Tourism: Jain Mandir Kundalpur', 'https://tourism.bihar.gov.in/en/destinations/nalanda/jain-mandir-kundalpur', 'government')
const VEERAYATAN = src('Veerayatan: Rajgir centre page', 'https://veerayatan.org/rajgir/')
const HASTINAPUR = src('Shri Hastinapur Jain Shwetambar Tirth Trust: campus and facilities', 'https://hastinapurjainshwetambertirth.in/english/mandir-parisar-vyavstha-kendr.php')
const UP_HASTINAPUR = src('UP Tourism (Govt of UP): Hastinapur', 'https://uptourism.gov.in/en/article/hastinapur', 'government')
const SBG_HOME = src('SDJMIMC Trust: Shri Kshetra Shravanabelagola home page', 'https://shravanabelagola.org/')
const SBG_STAY = src('Shri Kshetra Shravanabelagola: accommodation', 'https://shravanabelagola.org/accommodation')
const KT_SBG = src('Karnataka Tourism: Gomateshwara statue, Shravanabelagola', 'https://karnatakatourism.org/en/attractions/gommateshwara-monolith/', 'government')
const KT_MOODBIDRI = src('Karnataka Tourism: Thousand Pillar Jain Basadi, Moodbidri', 'https://karnatakatourism.org/en/attractions/thousand-piller-jain-basadi-moodbidre/', 'government')
const TG_KOLANUPAKA = src('Telangana Tourism: Kolanupaka heritage page', 'https://telanganatourism.gov.in/partials/destinations/heritage-spots/nalgonda/kolanupaka.html', 'government')
const KUNDALPUR_MP = src('Kundalpur kshetra (shreebadebaba.com): accommodation', 'https://shreebadebaba.com/accommodation/')
const SONAGIRI = src('District Administration Datia (Govt of MP): Sonagiri', 'https://datia.nic.in/en/tourist-place/sonagiri/', 'government')
const KHAJURAHO_PORTAL = src(
  'Govt of Madhya Pradesh temple portal (MPOnline): Shri Digamber Jain Swarnoday Atishay Kshetra, Khajuraho',
  'https://temples.mponline.gov.in/shri-digamber-jain-swarnoday-atishay-kshetra',
  'government',
)
const MP_KHAJURAHO_JAIN = src('Madhya Pradesh Tourism: Jain Temples of Khajuraho', 'https://www.mptourism.com/jain-temples-of-khajuraho-madhya-pradesh-india.html', 'government')
const BAWANGAJA = src('Barwani District Administration: Bawangaja', 'https://barwani.nic.in/en/tourist-place/bawangaja/', 'government')
const MUKTAGIRI = src('Muktagiri Trust: visitor guide', 'https://muktagiri.org/en/pilgrim-guide')

export const JAIN_STAY_DRESS: TempleStayDress[] = [
  {
    templeId: 'palitana',
    stays: [
      {
        name: 'Dharamshalas and bhojanshalas of Palitana',
        runBy: 'trust',
        detail:
          'Well over a hundred dharamshalas and about 50 bhojanshalas. The pedhi’s tirth page lists many with phone numbers to call. Its own Panch Bungalow Dharmashala at the foothill: 02848-252476. Some bhojanshalas serve ekasana, besana and ayambil meals.',
        source: SAKP_PALITANA,
      },
    ],
    staysNote: 'The pedhi shows no online room booking. No one may stay on the hill overnight.',
    carry: [
      { topic: 'footwear', text: 'The yatra is traditionally done barefoot. Cloth shoes, chappals or mojdi are available if you need them.', source: SAKP_PALITANA },
      { topic: 'bags', text: 'Do not carry any food or drink up the hill; the pedhi calls this strictly forbidden.', source: SAKP_PALITANA },
      { topic: 'clothes', text: 'Puja clothes are available on the hill.', source: SAKP_PALITANA },
    ],
    unpublished: ['phones', 'leather'],
  },
  {
    templeId: 'girnar',
    stays: [],
    staysNote: 'No official page we could read gives a stay or a booking channel at Girnar. We found no website of the Shwetambar or Digambar trusts.',
    staysNoteSource: GIRNAR,
    carry: [],
    unpublished: ['clothes', 'phones', 'bags', 'footwear', 'leather'],
  },
  {
    templeId: 'shankheshwar',
    stays: [],
    staysNote:
      'The district lists three dharamshalas: 108 Parsvnath Bhakti Vihar Trust on Highway Road, K P Sanghavi Dharmashala and Radhanpur Jain Dharmashala. It gives no phone or booking channel, so confirm rooms and Jain meals before you travel.',
    staysNoteSource: PATAN_STAY,
    carry: [],
    unpublished: ['clothes', 'phones', 'bags', 'footwear', 'leather'],
  },
  {
    templeId: 'taranga',
    stays: [
      {
        name: 'Pedhi dharamshalas on the hill (Juni Torrent, Navi Torrent, Girish-Vihar, Champaben)',
        runBy: 'trust',
        detail:
          'Four dharamshalas and two upashrays for sadhus and sadhvis. The bhojanshala is run by an independent trust. Ask the Taranga office: 9428000601 or 9428000602.',
        source: SAKP_TARANGA,
      },
    ],
    staysNote: 'The pedhi lists no online booking.',
    carry: [],
    unpublished: ['clothes', 'phones', 'bags', 'footwear', 'leather'],
  },
  {
    templeId: 'mahudi',
    stays: [],
    staysNote: 'No official page we could read gives a stay or a way to book. Contact the tirth office directly.',
    staysNoteSource: MAHUDI,
    carry: [{ topic: 'other', text: 'Eat the sukhdi prasad or give it away before you leave the premises.', source: MAHUDI }],
    unpublished: ['clothes', 'phones', 'bags', 'footwear', 'leather'],
  },
  {
    templeId: 'ranakpur',
    stays: [],
    staysNote: 'No official page we could read gives a booking channel for the dharamshala. Contact Seth Anandji Kalyanji Pedhi’s office at the tirth.',
    carry: [
      { topic: 'clothes', text: 'Dress modestly.', source: RANAKPUR_II },
      { topic: 'phones', text: 'Ask about camera charges at the ticket counter before taking photos.', source: RANAKPUR_II },
    ],
    unpublished: ['bags', 'footwear', 'leather'],
  },
  {
    templeId: 'dilwara',
    stays: [
      {
        name: 'Dharamshala inside the Dilwara compound',
        runBy: 'trust',
        detail: 'About 36 AC and non-AC rooms, double rooms and cottages, booked by phone on the numbers the temple page gives. Bhojanshala dinner runs from 4:30 PM until sunset.',
        source: DILWARA,
      },
    ],
    staysNote: 'No online booking is mentioned.',
    carry: [
      { topic: 'clothes', text: 'Wear modest clothes that cover your shoulders and knees.', source: DILWARA_II },
      { topic: 'phones', text: 'No cameras or mobile phones inside.', source: DILWARA_II },
      { topic: 'phones', text: 'No photography inside the temple complex.', source: DILWARA },
      { topic: 'leather', text: 'No leather items inside.', source: DILWARA_II },
    ],
    unpublished: ['bags', 'footwear'],
  },
  {
    templeId: 'nakoda',
    stays: [
      {
        name: 'Trust dharamshala (open 24x7)',
        runBy: 'trust',
        detail: 'AC and non-AC rooms. Sanghs can book in person or by the email the trust gives, with every member’s details and times. The bhojanshala serves a meal before evening.',
        bookUrl: 'https://www.nakodatirth.org/',
        source: NAKODA_FAQ,
      },
    ],
    staysNote: 'The trust does not say how far ahead rooms can be booked.',
    carry: [],
    unpublished: ['clothes', 'phones', 'bags', 'footwear', 'leather'],
  },
  {
    templeId: 'lodurva',
    stays: [],
    staysNote: 'No official page we could read gives a stay or booking channel. Contact the temple office at Lodurva directly.',
    staysNoteSource: LODURVA,
    carry: [],
    unpublished: ['clothes', 'phones', 'bags', 'footwear', 'leather'],
  },
  {
    templeId: 'shri-mahavirji',
    stays: [
      {
        name: 'Trust dharamshalas and yatri niwas (14 buildings)',
        runBy: 'trust',
        detail:
          'From AC double rooms to dormitory halls, most within about 100 m of the Katla main gate. Pay in full to confirm. Cancel 15 or more days ahead for a full refund.',
        bookUrl: 'https://www.shreemahaveerji.com/bookingAndCancelation',
        source: MAHAVIRJI_DS,
        moreSources: [MAHAVIRJI_BOOK, MAHAVIRJI_REFUND],
      },
      {
        name: 'Annapurna Bhojanalay',
        runBy: 'trust',
        detail: 'Jain food with no onion, garlic or root vegetables, 10 AM to 1:30 PM and 5 PM until sunset. No night meals.',
        source: MAHAVIRJI_FOOD,
      },
    ],
    carry: [],
    unpublished: ['clothes', 'phones', 'bags', 'footwear', 'leather'],
  },
  {
    templeId: 'sammed-shikharji',
    stays: [
      {
        name: 'Shaswat Bhawan and Shaswat Vihar, Madhuban',
        runBy: 'trust',
        detail: 'Run by a Digambar trust at the foot of the hill, with advance room booking on its own site, a lift and an ambulance for pilgrims.',
        bookUrl: 'https://www.shikharjishaswat.org/',
        source: SHIKHARJI,
      },
    ],
    staysNote: 'We could not find official sites for the other kothis and dharamshalas in Madhuban.',
    carry: [
      { topic: 'other', text: 'Liquor, non-veg food, intoxicants, pets, loud music and loudspeakers are banned on Parasnath Hill.', source: SHIKHARJI_PIB },
    ],
    unpublished: ['clothes', 'phones', 'bags', 'footwear', 'leather'],
  },
  {
    templeId: 'pavapuri',
    stays: [
      {
        name: 'Trust dharamshalas and rasoda (bhojanshala)',
        runBy: 'trust',
        detail: 'Old and new dharamshalas inside the Gaon Mandir and Samosaran premises, with pure Jain food. Sanghs should tell the office in advance.',
        bookUrl: 'https://www.pawapuritirth.org/room-booking.html',
        source: PAWAPURI_PLAN,
        moreSources: [PAWAPURI_ROOMS],
      },
    ],
    staysNote: 'The booking page lists no rates and the trust gives no meal timings.',
    carry: [
      { topic: 'footwear', text: 'Take off footwear before you enter the temple premises.', source: PAWAPURI_PLAN },
      { topic: 'leather', text: 'No leather items such as belts, wallets or bags inside the temple.', source: PAWAPURI_PLAN },
      { topic: 'phones', text: 'Keep your phone on silent, and ask permission before photographing inside the sanctum.', source: PAWAPURI_PLAN },
      { topic: 'other', text: 'Do not eat, drink or chew anything inside the temple.', source: PAWAPURI_PLAN },
    ],
    unpublished: ['clothes', 'bags'],
  },
  {
    templeId: 'rajgir-kundalpur',
    stays: [
      {
        name: 'Veerayatan Atithi Gruh, Rajgir',
        runBy: 'trust',
        detail: 'Takes up to 300 guests in the Vaibhargiri foothills, with a vegetarian bhojanshala. Book through the contacts on its Rajgir page.',
        source: VEERAYATAN,
      },
    ],
    carry: [
      { topic: 'clothes', text: 'Dress modestly and keep silence during prayers at Kundalpur.', source: KUNDALPUR_BIHAR },
      { topic: 'phones', text: 'Phones and cameras are allowed at Kundalpur.', source: KUNDALPUR_BIHAR },
    ],
    unpublished: ['bags', 'footwear', 'leather'],
  },
  {
    templeId: 'hastinapur',
    stays: [
      {
        name: 'Shwetambar trust dharamshalas (three buildings)',
        runBy: 'trust',
        detail: 'Over 380 rooms, some air-conditioned, and a bhojanshala with free meals for pilgrims. No online booking: call +91 87555 03350.',
        source: HASTINAPUR,
      },
      {
        name: 'Digambar committee dharamshalas and Kailash Parvat Yatri Niwas',
        runBy: 'trust',
        detail: 'UP Tourism says the Digambar committee runs its own dharamshalas, and Kailash Parvat has a Yatri Niwas and bhojanshala.',
        source: UP_HASTINAPUR,
      },
    ],
    carry: [],
    unpublished: ['clothes', 'phones', 'bags', 'footwear', 'leather'],
  },
  {
    templeId: 'shravanabelagola',
    stays: [
      {
        name: 'Vidyanand Nilaya and trust dharamshalas',
        runBy: 'trust',
        detail: 'Send a request with dates, guests and room type; the office confirms by phone or email. Desk: 9353667645. The bhojanalaya serves 8:30 AM to 2 PM and 4 to 6 PM.',
        bookUrl: 'https://shravanabelagola.org/accommodation',
        source: SBG_STAY,
        moreSources: [SBG_HOME],
      },
    ],
    carry: [
      { topic: 'clothes', text: 'Modest, traditional clothes. Short dresses are not allowed.', source: SBG_HOME },
      { topic: 'footwear', text: 'No footwear on the hill.', source: KT_SBG },
      { topic: 'bags', text: 'No plastic. Deposit it at the office or throw it away before you climb.', source: SBG_HOME },
    ],
    unpublished: ['phones', 'leather'],
  },
  {
    templeId: 'moodbidri',
    stays: [],
    staysNote: 'Karnataka Tourism names homestays and lodges in town but no stay run by the basadis or the government.',
    staysNoteSource: KT_MOODBIDRI,
    carry: [
      { topic: 'clothes', text: 'Dress modestly and keep silent in the basadi.', source: KT_MOODBIDRI },
      { topic: 'phones', text: 'Photography may be restricted inside the garbhagriha.', source: KT_MOODBIDRI },
    ],
    unpublished: ['bags', 'footwear', 'leather'],
  },
  {
    templeId: 'kulpakji',
    stays: [],
    staysNote: 'No official page we read lists the tirth’s dharamshala. Telangana Tourism notes a few hotels in Aler town, about 4 km away. Ask the tirth office directly.',
    staysNoteSource: TG_KOLANUPAKA,
    carry: [],
    unpublished: ['clothes', 'phones', 'bags', 'footwear', 'leather'],
  },
  {
    templeId: 'kundalpur-mp',
    stays: [
      {
        name: 'Kshetra accommodation (Aavas Vyavastha)',
        runBy: 'trust',
        detail: 'Rooms are booked through the kshetra’s website or its accommodation line, +91-77718 34880. Room types, charges and meal timings were not yet published.',
        bookUrl: 'https://shreebadebaba.com/accommodation/',
        source: KUNDALPUR_MP,
      },
    ],
    carry: [],
    unpublished: ['clothes', 'phones', 'bags', 'footwear', 'leather'],
  },
  {
    templeId: 'sonagiri',
    stays: [],
    staysNote: 'No official page we could read gives a booking channel. Contact the kshetra office directly and be wary of other booking sites.',
    staysNoteSource: SONAGIRI,
    carry: [],
    unpublished: ['clothes', 'phones', 'bags', 'footwear', 'leather'],
  },
  {
    templeId: 'khajuraho-jain',
    stays: [
      {
        name: 'Kshetra rooms and halls',
        runBy: 'trust',
        detail: 'Listed on the Madhya Pradesh government temple portal under the kshetra’s name: non-AC room ₹400, AC ₹700, VIP AC ₹1,000, each for up to four. Portal charges and GST are added.',
        bookUrl: 'https://temples.mponline.gov.in/shri-digamber-jain-swarnoday-atishay-kshetra',
        source: KHAJURAHO_PORTAL,
      },
    ],
    carry: [
      { topic: 'bags', text: 'Luggage is not allowed inside the temples; use the cloakroom.', source: MP_KHAJURAHO_JAIN },
      { topic: 'clothes', text: 'MP Tourism suggests cotton clothes, a hat or umbrella, water and comfortable shoes.', source: MP_KHAJURAHO_JAIN },
    ],
    unpublished: ['phones', 'footwear', 'leather'],
  },
  {
    templeId: 'bawangaja',
    stays: [],
    staysNote: 'No official page we could read gives a way to book rooms. We found no working website for the kshetra’s trust.',
    staysNoteSource: BAWANGAJA,
    carry: [],
    unpublished: ['clothes', 'phones', 'bags', 'footwear', 'leather'],
  },
  {
    templeId: 'muktagiri',
    stays: [
      {
        name: 'Trust dharamshala, cottages and bhojanshala',
        runBy: 'trust',
        detail:
          'AC and non-AC rooms, cottages and group halls. Sattvic Jain food: lunch 11 AM to 1:30 PM and an evening meal before sunset. No booking method is published, so email the office first.',
        source: MUKTAGIRI,
      },
    ],
    carry: [
      { topic: 'clothes', text: 'Wear modest, decent clothing.', source: MUKTAGIRI },
      { topic: 'leather', text: 'Leather items, tobacco, gutkha and intoxicants are banned on the hill and in the temples.', source: MUKTAGIRI },
      { topic: 'bags', text: 'Put plastic only in the marked dustbins.', source: MUKTAGIRI },
    ],
    unpublished: ['phones', 'footwear'],
  },
]
