/**
 * Official transport sites the trip planner links to, one per state or shrine.
 *
 * Rule: a site is listed only when a government page names it as the corporation's own
 * site, or when the site sits on a government-only domain (gov.in or nic.in) and its own
 * pages say who runs it. Nothing here gives a travel time, fare or distance: the planner
 * links out and the pilgrim checks those on the official site.
 *
 * A state with no confirmed site is listed in STATE_BUS_UNCONFIRMED and the planner says
 * so, rather than linking a look-alike or a ticket reseller.
 *
 * Checked 31 Dec 2026.
 */

export const TRANSPORT_REVIEWED_ON = '2026-12-31'

export type TransportKind = 'rail' | 'bus' | 'shrineBus' | 'helicopter'

export interface OfficialLink {
  id: string
  kind: TransportKind
  /** English name, as the operator writes it. */
  name: string
  url: string
  domain: string
  /** Where we confirmed that the site belongs to the operator. Kept for reviewers. */
  checkedVia: string
}

/** Train tickets in India are sold online by IRCTC for Indian Railways. */
export const RAIL_BOOKING: OfficialLink = {
  id: 'irctc',
  kind: 'rail',
  name: 'IRCTC',
  url: 'https://www.irctc.co.in',
  domain: 'irctc.co.in',
  checkedVia: 'IRCTC Internet Ticketing page (irctc.com): "rail ticket booking through its Website www.irctc.co.in"',
}

/** State road transport corporations, keyed by the `state` field of a temple. */
export const STATE_BUS: Partial<Record<string, OfficialLink>> = {
  'Andhra Pradesh': {
    id: 'apsrtc',
    kind: 'bus',
    name: 'APSRTC',
    url: 'https://www.apsrtc.ap.gov.in',
    domain: 'apsrtc.ap.gov.in',
    checkedVia: 'Government of India web directory (igod.gov.in), Transport sector listing',
  },
  Assam: {
    id: 'astc',
    kind: 'bus',
    name: 'Assam State Transport Corporation',
    url: 'https://astc.assam.gov.in',
    domain: 'astc.assam.gov.in',
    checkedVia: 'Government of Assam domain; the site’s own About page introduces ASTC',
  },
  'Jammu and Kashmir': {
    id: 'jksrtc',
    kind: 'bus',
    name: 'J&K State Road Transport Corporation',
    url: 'https://jktransport.nic.in/srtc.html',
    domain: 'jktransport.nic.in',
    checkedVia: 'Transport Department, Government of Jammu and Kashmir: its own SRTC page',
  },
  Kerala: {
    id: 'ksrtc-kerala',
    kind: 'bus',
    name: 'Kerala State Road Transport Corporation',
    url: 'https://www.keralartc.com',
    domain: 'keralartc.com',
    checkedVia: 'Kannur district administration page on KSRTC (kannur.nic.in) names www.keralartc.com',
  },
  Maharashtra: {
    id: 'msrtc',
    kind: 'bus',
    name: 'MSRTC',
    url: 'https://msrtc.maharashtra.gov.in',
    domain: 'msrtc.maharashtra.gov.in',
    checkedVia: 'Government of Maharashtra domain; the site is MSRTC’s own',
  },
  Odisha: {
    id: 'osrtc',
    kind: 'bus',
    name: 'Odisha State Road Transport Corporation',
    url: 'https://odishatransport.gov.in/content/OSRTC/',
    domain: 'odishatransport.gov.in',
    checkedVia: 'Commerce and Transport Department, Government of Odisha: its own OSRTC page',
  },
  Punjab: {
    id: 'punbus',
    kind: 'bus',
    name: 'Punjab Roadways / PUNBUS',
    url: 'https://punjabroadways.punjab.gov.in',
    domain: 'punjabroadways.punjab.gov.in',
    checkedVia: 'Government of Punjab domain; the site describes PUNBUS as a wholly owned Punjab Government company',
  },
  Rajasthan: {
    id: 'rsrtc',
    kind: 'bus',
    name: 'Rajasthan State Road Transport Corporation',
    url: 'https://transport.rajasthan.gov.in/rsrtc',
    domain: 'transport.rajasthan.gov.in',
    checkedVia: 'Transport Department, Government of Rajasthan: its own RSRTC page',
  },
  Uttarakhand: {
    id: 'utc',
    kind: 'bus',
    name: 'Uttarakhand Transport Corporation',
    url: 'https://utconline.uk.gov.in',
    domain: 'utconline.uk.gov.in',
    checkedVia: 'Government of Uttarakhand domain; footer says "Owned and Maintained by Uttarakhand Transport Corporation"',
  },
}

/**
 * States with temples on the site whose bus corporation site we could not confirm on a
 * government page yet. For Madhya Pradesh we found no state bus corporation site at all.
 * Karnataka, Telangana, Bihar and Jharkhand came with the Jain tirths and are not checked yet.
 */
export const STATE_BUS_UNCONFIRMED = ['Tamil Nadu', 'Gujarat', 'Uttar Pradesh', 'Madhya Pradesh', 'Karnataka', 'Telangana', 'Bihar', 'Jharkhand']

/** Shrine-specific services that the shrine board or a state body runs, by temple id. */
export const SHRINE_TRANSPORT: Partial<Record<string, OfficialLink[]>> = {
  'kedarnath-badrinath': [
    {
      id: 'heliyatra',
      kind: 'helicopter',
      name: 'IRCTC HeliYatra (Kedarnath)',
      url: 'https://heliyatra.irctc.co.in/general-instructions',
      domain: 'heliyatra.irctc.co.in',
      checkedVia: 'Kedarnath guide on this site, from the Uttarakhand government notice; the only online seller',
    },
  ],
  'vaishno-devi': [
    {
      id: 'smvdsb-heli',
      kind: 'helicopter',
      name: 'Shri Mata Vaishno Devi Shrine Board',
      url: 'https://www.maavaishnodevi.org',
      domain: 'maavaishnodevi.org',
      checkedVia: 'The Shrine Board’s portal, where helicopter and battery car seats are booked',
    },
  ],
  srisailam: [
    {
      id: 'apsrtc-srisailam',
      kind: 'shrineBus',
      name: 'APSRTC buses to Srisailam',
      url: 'https://apsrtc.ap.gov.in/fp_srisailam.php',
      domain: 'apsrtc.ap.gov.in',
      checkedVia: 'APSRTC’s own Srisailam page, already cited in the Srisailam guide',
    },
  ],
}
