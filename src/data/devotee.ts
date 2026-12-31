/**
 * Devotee-facing facts that each rest on one official or government page.
 * Every entry names its source and the day it was checked. A temple that is
 * not listed here shows no drawing, no "open now" line and no rule list:
 * the sheet falls back to our general notes and points to the official site.
 */

export interface SourceRef {
  /** Who publishes the page, in plain words. */
  label: string
  url: string
  /**
   * temple: the temple or its trust. government: a state or central government page.
   * press: a news report (shown as Reported). listed: a site we list but could not confirm.
   */
  kind: 'temple' | 'government' | 'press' | 'listed'
  /** ISO date (YYYY-MM-DD) we last read the page. */
  checkedOn: string
}

export type MenFigure = 'dhoti-upper' | 'dhoti-bare'
export type WomenFigure = 'saree'

export interface DressRule {
  templeId: string
  /** Which darshans or areas the rule covers, from the source. */
  appliesTo: string
  men: { wear: string; figure: MenFigure }
  women: { wear: string; figure: WomenFigure }
  /** What the source says is not allowed, when it says. */
  notAllowed?: string
  source: SourceRef
}

export const DRESS_RULES: DressRule[] = [
  {
    templeId: 'tirumala',
    appliesTo: 'Arjitha Sevas, break darshan, and the ₹300 and ₹50 darshans',
    men: { wear: 'Dhoti or pyjama with an upper cloth', figure: 'dhoti-upper' },
    women: { wear: 'Saree or half-saree with blouse, or churidar with pyjama and upper cloth', figure: 'saree' },
    source: {
      label: 'TTD, tirumala.org',
      url: 'https://tirumala.org/DressCode.aspx',
      kind: 'temple',
      checkedOn: '2026-12-26',
    },
  },
  {
    templeId: 'guruvayur',
    appliesTo: 'Inside the temple',
    men: { wear: 'Plain white or cream dhoti', figure: 'dhoti-bare' },
    women: { wear: 'Saree, skirt with blouse, or churidar', figure: 'saree' },
    notAllowed: 'Shirts, trousers, vests, pyjamas, lungis (printed dhotis), jeans and footwear',
    source: {
      label: 'Kerala Tourism, Government of Kerala',
      url: 'https://www.keralatourism.org/faq/is-there-any-dress-code-for-guruvayur-temple',
      kind: 'government',
      checkedOn: '2026-12-26',
    },
  },
  {
    templeId: 'padmanabhaswamy',
    appliesTo: 'Inside the temple',
    men: { wear: 'Mundu or dhoti reaching the heels, with no shirt', figure: 'dhoti-bare' },
    women: { wear: 'Saree, set-mundu (mundum neriyathum), skirt and blouse, or half-saree', figure: 'saree' },
    notAllowed: 'Shirts of any kind for men',
    source: {
      label: 'Kerala Tourism, Government of Kerala',
      url: 'https://www.keralatourism.org/faq/is-there-any-dress-code-for-padmanabha-swamy-temple',
      kind: 'government',
      checkedOn: '2026-12-26',
    },
  },
]

/** One opening window in IST, as "HH:MM" 24-hour times. A close earlier than the open runs past midnight. */
export interface HoursSession {
  open: string
  close: string
}

/** An aarti, pooja or ritual at a published time ("HH:MM" IST). end is set only when the source gives one. */
export interface HoursEvent {
  at: string
  end?: string
  name: string
}

/** One weekday's own timetable, when the source gives that day different hours. */
export interface DayHours {
  sessions: HoursSession[]
  events?: HoursEvent[]
  /** The source gives only when darshan starts that day, not when it ends. */
  startsAt?: string
}

export interface PublishedHours {
  templeId: string
  /** Darshan windows on a normal day. Empty with eventsOnly: the source lists rituals but no closing time. */
  sessions: HoursSession[]
  /** Aartis and rituals on a normal day, at the times the source gives. */
  events?: HoursEvent[]
  /** True when the source gives a daily programme but no darshan windows, so we never say open or closed. */
  eventsOnly?: boolean
  /**
   * Weekday overrides, 0 = Sunday. null: the source says that day differs but does not list it in full,
   * so the page says to check the trust's timetable instead of guessing.
   */
  days?: Partial<Record<0 | 1 | 2 | 3 | 4 | 5 | 6, DayHours | null>>
  /** When the timetable only covers part of the year, as MM-DD (may wrap past 31 Dec). */
  season?: { from: string; to: string }
  /** When the timetable only covers set dates, as YYYY-MM-DD (inclusive). */
  validFrom?: string
  validTo?: string
  /** MM-DD days the source warns follow special hours (such as New Year's Eve): we say check, not open. */
  checkDays?: string[]
  /** Anything the source says that changes the windows, in plain words. */
  note?: string
  source: SourceRef
}

export const PUBLISHED_HOURS: PublishedHours[] = [
  // Only timetables the temple, its trust or the state's own site for that shrine publishes.
  // Tourism portals (Incredible India, state tourism) are not used here, so Guruvayur, Mahakal,
  // Jagannath, Khatu Shyam, Padmanabhaswamy and Srisailam say "check the trust's timings".
  // Banke Bihari is left out: bihariji.org's home page and its own Contact page FAQ give
  // different hours, so no "open now" line until they agree.
  {
    templeId: 'dwarka',
    // Morning 6:30–1:00 and evening 5:00–9:30, with the published closures cut out.
    sessions: [
      { open: '06:30', close: '08:00' },
      { open: '09:00', close: '09:30' },
      { open: '09:45', close: '10:15' },
      { open: '10:30', close: '11:05' },
      { open: '11:20', close: '12:00' },
      { open: '12:20', close: '13:00' },
      { open: '17:00', close: '17:30' },
      { open: '17:45', close: '19:15' },
      { open: '19:30', close: '20:00' },
      { open: '20:10', close: '21:00' },
      { open: '21:20', close: '21:30' },
    ],
    events: [
      { at: '06:30', name: 'Mangla Arti' },
      { at: '10:30', name: 'Shringar Arti' },
      { at: '17:00', name: 'Uthappan darshan' },
      { at: '19:30', name: 'Sandhya Arti' },
      { at: '20:30', name: 'Shayan Arti' },
    ],
    note: 'Times may change on festival days.',
    source: {
      label: 'Dwarkadhish Temple, dwarkadhish.org',
      url: 'https://www.dwarkadhish.org/jagad-mandir/time-table/',
      kind: 'temple',
      checkedOn: '2026-12-31',
    },
  },
  {
    templeId: 'kamakhya',
    sessions: [
      { open: '08:00', close: '13:00' },
      { open: '14:30', close: '17:15' },
    ],
    note: 'Regular schedule. Doors close 1:00 to 2:30 PM for the bhog offering. Special days open at 9:00 AM and close at sunset.',
    source: { label: 'Maa Kamakhya Devalaya, maakamakhya.org', url: 'https://maakamakhya.org/index', kind: 'temple', checkedOn: '2026-12-31' },
  },
  {
    templeId: 'omkareshwar',
    // Mangal 5:00 AM–12:20 PM, Madhyanha 1:15–4:00 PM, Shringar 4:30–9:30 PM, Shayan 10:00–10:30 PM.
    sessions: [
      { open: '05:00', close: '12:20' },
      { open: '13:15', close: '16:00' },
      { open: '16:30', close: '21:30' },
      { open: '22:00', close: '22:30' },
    ],
    events: [
      { at: '04:30', end: '05:00', name: 'Mangal Aarti' },
      { at: '12:20', end: '13:15', name: 'Midday bhog (no darshan)' },
      { at: '16:00', end: '16:30', name: 'Evening shringar (no darshan)' },
      { at: '21:30', end: '22:00', name: 'Shayan Aarti' },
    ],
    days: {
      1: {
        sessions: [
          { open: '05:00', close: '12:20' },
          { open: '13:15', close: '16:00' },
          { open: '16:30', close: '21:30' },
          { open: '22:00', close: '22:30' },
        ],
        events: [
          { at: '04:30', end: '05:00', name: 'Mangal Aarti' },
          { at: '12:20', end: '13:15', name: 'Midday bhog (no darshan)' },
          { at: '16:00', name: 'Monday palki to Koti Tirth Ghat' },
          { at: '16:00', end: '16:30', name: 'Evening shringar (no darshan)' },
          { at: '21:30', end: '22:00', name: 'Shayan Aarti' },
        ],
      },
    },
    note: 'Darshan stops during aarti and shringar. Times may change on special occasions.',
    source: {
      label: 'Shri Omkareshwar Temple Trust, shriomkareshwar.org',
      url: 'https://shriomkareshwar.org/FAQ.aspx',
      kind: 'temple',
      checkedOn: '2026-12-31',
    },
  },
  {
    templeId: 'kashi',
    // Temple 3:00 AM–11:00 PM; darshan between the aartis, per the Trust's FAQ.
    sessions: [
      { open: '04:00', close: '11:00' },
      { open: '12:20', close: '19:00' },
      { open: '20:30', close: '21:00' },
    ],
    events: [
      { at: '03:00', end: '04:00', name: 'Mangala Aarti' },
      { at: '11:15', end: '12:20', name: 'Bhog Aarti' },
      { at: '19:00', end: '20:15', name: 'Sapta Rishi Aarti' },
      { at: '21:00', end: '22:15', name: 'Shringar Aarti' },
      { at: '22:30', end: '23:00', name: 'Shayan Aarti' },
    ],
    note: 'Temple open 3:00 AM to 11:00 PM; general darshan pauses for each aarti. Aarti tickets ask you to report early.',
    source: {
      label: 'Shri Kashi Vishwanath Temple Trust, shrikashivishwanath.org',
      url: 'https://www.shrikashivishwanath.org/pdffile/FAQ_SHRI_KASHI_VISHWANTH_TEMPLE_2_0_pdf.pdf',
      kind: 'temple',
      checkedOn: '2026-12-31',
    },
  },
  {
    templeId: 'meenakshi',
    sessions: [
      { open: '05:00', close: '12:30' },
      { open: '16:00', close: '22:00' },
    ],
    note: 'Closed 12:30 to 4:00 PM. The temple site gives 10:00 PM as closing; the Madurai district page gives 9:30 PM. Pooja times can change during festivals.',
    source: {
      label: 'HR&CE Tamil Nadu, maduraimeenakshi.hrce.tn.gov.in',
      url: 'https://maduraimeenakshi.hrce.tn.gov.in/',
      kind: 'temple',
      checkedOn: '2026-12-31',
    },
  },
  {
    templeId: 'rameswaram',
    sessions: [
      { open: '05:00', close: '13:00' },
      { open: '15:15', close: '20:00' },
    ],
    events: [{ at: '05:00', end: '06:00', name: 'Spatika Linga darshan' }],
    note: 'Temple opens 4:00 AM and closes by 9:00 PM. Theertham bath 5:30 AM to 12:30 PM and 3:00 to 7:00 PM.',
    source: {
      label: 'Arulmigu Ramanathaswamy Temple, HR&CE Tamil Nadu',
      url: 'https://rameswaramramanathar.hrce.tn.gov.in/',
      kind: 'temple',
      checkedOn: '2026-12-31',
    },
  },
  {
    templeId: 'somnath',
    sessions: [{ open: '06:00', close: '22:00' }],
    events: [
      { at: '07:00', name: 'Aarti' },
      { at: '12:00', name: 'Aarti' },
      { at: '19:00', name: 'Aarti' },
      { at: '19:45', name: 'Jay Somnath sound and light show' },
    ],
    source: { label: 'Shree Somnath Trust, somnath.org', url: 'https://somnath.org/faq/', kind: 'temple', checkedOn: '2026-12-31' },
  },
  {
    templeId: 'shirdi',
    // Darshan queue per the Sansthan FAQ; its home page shows Samadhi Mandir darshan from 6:25 AM.
    sessions: [{ open: '06:00', close: '21:30' }],
    events: [
      { at: '04:45', name: 'Temple opens' },
      { at: '05:15', name: 'Kakad Aarti' },
      { at: '12:00', name: 'Madhyan Aarti' },
      { at: '22:00', name: 'Shej Aarti' },
    ],
    // The Sansthan kept the Samadhi Mandir open all night on 31 Dec 2025 and skipped Shej and Kakad Aarti.
    checkDays: ['12-31', '01-01'],
    note: 'Darshan queue 6:00 AM to 9:30 PM (the home page shows Samadhi darshan from 6:25 AM). Dhoop Aarti is at sunset. Festival nights change these times.',
    source: { label: 'Shri Saibaba Sansthan Trust, sai.org.in', url: 'https://sai.org.in/en/faq', kind: 'temple', checkedOn: '2026-12-31' },
  },
  {
    templeId: 'siddhivinayak',
    // Wednesday to Monday share one timetable.
    sessions: [
      { open: '06:00', close: '12:00' },
      { open: '12:30', close: '19:00' },
      { open: '20:00', close: '21:50' },
    ],
    events: [
      { at: '05:30', end: '06:00', name: 'Kakad Aarti' },
      { at: '12:05', end: '12:30', name: 'Naivedya' },
      { at: '19:00', name: 'Dhup Aarti' },
      { at: '19:30', end: '20:00', name: 'Evening aarti' },
      { at: '21:50', name: 'Shejaarti' },
    ],
    // Tuesday runs from 3:15 AM to past 11:30 PM, but the schedule does not list Tuesday's daytime hours in full.
    days: { 2: null },
    note: 'Tuesday and Chaturthi days have their own longer timetable. Check the Trust schedule for those days.',
    source: {
      label: 'Shree Siddhivinayak Ganapati Temple Trust, siddhivinayak.org',
      url: 'https://www.siddhivinayak.org/temple-schedule/',
      kind: 'temple',
      checkedOn: '2026-12-31',
    },
  },
  {
    templeId: 'tirumala',
    // TTD lists full darshan hours for Monday, Tuesday and Friday; other days give only a start time.
    sessions: [],
    events: [
      { at: '03:00', end: '03:30', name: 'Suprabhatam' },
      { at: '03:30', end: '04:00', name: 'Thomala Seva' },
      { at: '17:00', end: '17:30', name: 'Sahasra Deepalankara Seva' },
      { at: '01:30', name: 'Ekantha Seva' },
    ],
    days: {
      0: { sessions: [], startsAt: '07:30' },
      1: {
        sessions: [
          { open: '07:00', close: '19:00' },
          { open: '20:00', close: '01:00' },
        ],
      },
      2: {
        sessions: [
          { open: '07:00', close: '19:00' },
          { open: '20:00', close: '01:00' },
        ],
      },
      3: { sessions: [], startsAt: '09:30' },
      4: { sessions: [], startsAt: '08:00' },
      5: {
        sessions: [
          { open: '09:00', close: '20:00' },
          { open: '21:00', close: '22:00' },
        ],
        events: [
          { at: '03:00', end: '03:30', name: 'Suprabhatam' },
          { at: '04:30', end: '06:00', name: 'Abhishekam' },
          { at: '07:00', end: '08:00', name: 'Thomala Seva' },
          { at: '17:00', end: '17:30', name: 'Sahasra Deepalankara Seva' },
          { at: '22:30', name: 'Ekantha Seva' },
        ],
      },
      6: { sessions: [], startsAt: '07:30' },
    },
    note: 'TTD says darshan may go on past 1 AM when demand is high, and the queue itself can take many hours. Ekantha Seva is the last ritual of the night.',
    source: { label: 'TTD, tirumala.org', url: 'https://www.tirumala.org/DailySevas.aspx', kind: 'temple', checkedOn: '2026-12-31' },
  },
  {
    templeId: 'sabarimala',
    // Makaravilakku 2026-27: regular poojas from 3 AM on 31 Dec. 14 Jan (Makaravilakku) has its own order.
    sessions: [
      { open: '03:00', close: '13:00' },
      { open: '15:00', close: '23:00' },
    ],
    events: [
      { at: '03:30', name: 'Ganapathi Homam' },
      { at: '07:30', name: 'Usha Pooja' },
      { at: '12:30', name: 'Ucha Pooja' },
      { at: '18:30', name: 'Deeparadhana' },
      { at: '19:00', end: '21:30', name: 'Pushpabhishekam' },
      { at: '21:30', name: 'Athazha Pooja' },
      { at: '23:00', name: 'Harivarasanam, then the sanctum closes' },
    ],
    validFrom: '2026-12-31',
    validTo: '2027-01-13',
    note: 'Season timetable for Makaravilakku 2026-27. The temple is not open all year; 14 Jan 2027 (Makaravilakku) and the days after follow their own notices.',
    source: {
      label: "Government of Kerala's official Sabarimala site, sabarimala.kerala.gov.in",
      url: 'https://sabarimala.kerala.gov.in/pooja-timing.php',
      kind: 'government',
      checkedOn: '2026-12-31',
    },
  },
  {
    templeId: 'golden-temple',
    // SGPC gives the day's programme, not a closing time, so we list what is next and never say "closed".
    sessions: [],
    eventsOnly: true,
    events: [
      { at: '03:00', name: 'Doors open and kirtan begins' },
      { at: '04:00', end: '07:00', name: 'Asa Di Var kirtan' },
      { at: '05:00', name: 'Palki Sahib brings Guru Granth Sahib' },
      { at: '05:30', name: 'First Hukamnama' },
      { at: '06:00', name: 'First Ardas' },
      { at: '07:15', name: 'Second Ardas and Hukamnama' },
      { at: '21:30', name: 'Closing Hukamnama' },
      { at: '21:45', name: 'Palki Sahib leaves for Sri Akal Takht Sahib' },
    ],
    season: { from: '12-18', to: '02-17' },
    note: 'Winter timetable (18 Dec to 17 Feb). Sodar Rehras is after sunset. SGPC says summer times differ.',
    source: { label: 'SGPC, sgpc.net', url: 'https://old.sgpc.net/time_eng.asp', kind: 'temple', checkedOn: '2026-12-31' },
  },
]

/** Visit rules the temple itself publishes, shown in "Before you go" with their source. */
export interface VisitRules {
  templeId: string
  rules: string[]
  source: SourceRef
}

export const VISIT_RULES: VisitRules[] = [
  {
    templeId: 'tirumala',
    rules: [
      'Bathe and wear clean clothes before you enter the shrine.',
      'No footwear in or around the temple.',
      'No helmets, caps, turbans or hats inside the temple.',
    ],
    source: { label: 'TTD, tirumala.org', url: 'https://tirumala.org/Dos_Donot.aspx', kind: 'temple', checkedOn: '2026-12-26' },
  },
]

export function dressRuleFor(templeId: string): DressRule | undefined {
  return DRESS_RULES.find((rule) => rule.templeId === templeId)
}

export function hoursFor(templeId: string): PublishedHours | undefined {
  return PUBLISHED_HOURS.find((hours) => hours.templeId === templeId)
}

export function visitRulesFor(templeId: string): VisitRules | undefined {
  return VISIT_RULES.find((rules) => rules.templeId === templeId)
}
