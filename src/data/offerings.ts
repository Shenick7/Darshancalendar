/**
 * Official donation and prasad pages, one entry per temple.
 *
 * Clean as water:
 * - Every link sits on the trust's own listed address (or a part of it). A test checks this.
 * - No UPI ID, QR code, bank number, phone number or outside seller is ever stored here,
 *   even when a trust page shows one. We link the trust's own page and nothing else.
 * - When a trust's page sends people to a different address (for example a prasad shop
 *   on another domain), we link the trust's own page that carries that link, not the outside site.
 * - Where we could not confirm an official online page, we say so and send people to the
 *   temple's own counter or hundi.
 *
 * Checked by hand on the trust sites on 31 Dec 2026 (research notes in the project files).
 */

export const OFFERINGS_CHECKED = '2026-12-31'
export const OFFERINGS_CHECKED_LABEL = '31 Dec 2026'

/** What a donation page covers, as short labels the app translates. */
export type GivingPurpose =
  | 'general'
  | 'annadanam'
  | 'gaushala'
  | 'renovation'
  | 'pooja'
  | 'trustFund'
  | 'rooms'
  | 'bhog'

export type DonationInfo =
  /** The trust takes donations online on this page. */
  | { status: 'online'; url: string; purposes: GivingPurpose[]; onHome?: boolean }
  /** The trust's page gives its own bank details for transfer; no online payment. We link the page only. */
  | { status: 'bank-page'; url: string; purposes: GivingPurpose[] }
  /** We could not confirm an official online donation page. Give at the temple's hundi or counter. */
  | { status: 'not-confirmed' }

export type PrasadInfo =
  /** The trust delivers prasad to your door; this page is where to book it. */
  | { status: 'delivery'; url: string; onHome?: boolean }
  /** The trust posts prasad (for example with a donation receipt); this page explains how. */
  | { status: 'postal'; url: string }
  /** We found no online or postal prasad on the trust's own site. */
  | { status: 'not-found' }

export interface TempleOfferings {
  donation: DonationInfo
  prasad: PrasadInfo
  /** The trust's own page that warns about fake sites or agents, if it has one. */
  trustWarningUrl?: string
}

const NONE: TempleOfferings = { donation: { status: 'not-confirmed' }, prasad: { status: 'not-found' } }

export const OFFERINGS: Record<string, TempleOfferings> = {
  tirumala: {
    donation: { status: 'online', url: 'https://tirumala.org/Donations.aspx', purposes: ['general', 'annadanam', 'trustFund'] },
    prasad: { status: 'not-found' },
  },
  ayodhya: {
    donation: { status: 'online', url: 'https://srjbtkshetra.org', purposes: ['general'], onHome: true },
    prasad: { status: 'not-found' },
  },
  kashi: {
    donation: { status: 'online', url: 'https://shrikashivishwanath.org/general/donate', purposes: ['general', 'annadanam', 'pooja'] },
    prasad: { status: 'not-found' },
  },
  // The Mahakal donation page loads only with scripts, so we could not read or confirm it.
  mahakal: NONE,
  shirdi: {
    donation: { status: 'online', url: 'https://sai.org.in/en/node/4547', purposes: ['general', 'annadanam', 'renovation', 'pooja'] },
    prasad: { status: 'postal', url: 'https://sai.org.in/en/node/4547' },
    trustWarningUrl: 'https://sai.org.in/faq',
  },
  'vaishno-devi': {
    donation: { status: 'online', url: 'https://legacy.maavaishnodevi.org/wherdonate.aspx', purposes: ['general'] },
    prasad: { status: 'delivery', url: 'https://www.maavaishnodevi.org', onHome: true },
    trustWarningUrl: 'https://www.maavaishnodevi.org/blog/circulars',
  },
  // Kanikka is on onlinetdb.com, which is not one of the Board's listed addresses. Not linked until confirmed.
  sabarimala: NONE,
  somnath: {
    donation: {
      status: 'online',
      url: 'https://somnath.org/online-donation/',
      purposes: ['general', 'pooja', 'gaushala', 'annadanam', 'rooms'],
    },
    // The trust's home page carries its prasad booking link, which opens another address. We link the trust's page.
    prasad: { status: 'delivery', url: 'https://somnath.org/', onHome: true },
    trustWarningUrl: 'https://somnath.org/online-donation/',
  },
  jagannath: {
    donation: { status: 'online', url: 'https://www.shreejagannatha.in/online-donation/', purposes: ['general', 'trustFund', 'renovation'] },
    prasad: { status: 'not-found' },
    trustWarningUrl: 'https://www.shreejagannatha.in/',
  },
  // HR&CE temple pages would not load for us. Not linked until confirmed.
  rameswaram: NONE,
  meenakshi: NONE,
  // Donation and prasad bookings are on sreepadmanabhaswamytemple.org, not the listed spst.in. Not linked until confirmed.
  padmanabhaswamy: NONE,
  // guruvayurdevaswom.in did not load for us. Not linked until confirmed.
  guruvayur: NONE,
  siddhivinayak: {
    donation: { status: 'online', url: 'https://www.siddhivinayak.org/donation/', purposes: ['general'] },
    prasad: { status: 'not-found' },
    trustWarningUrl: 'https://www.siddhivinayak.org/donation/',
  },
  'kedarnath-badrinath': {
    donation: {
      status: 'online',
      url: 'https://badrinath-kedarnath.gov.in/online-services/donate/donate.aspx',
      purposes: ['general', 'renovation', 'bhog'],
    },
    prasad: { status: 'not-found' },
  },
  'golden-temple': {
    donation: { status: 'online', url: 'https://sgpc.net/daswandh-donations/', purposes: ['general'] },
    prasad: { status: 'not-found' },
  },
  kamakhya: {
    donation: { status: 'bank-page', url: 'https://maakamakhya.org/donation', purposes: ['general'] },
    prasad: { status: 'not-found' },
    trustWarningUrl: 'https://maakamakhya.org',
  },
  // We could not confirm that the committee runs the listed site, so we link no donation page.
  'khatu-shyam': NONE,
  // dwarkadhish.org never says it is the official site and no government page links it. Not linked until confirmed.
  dwarka: NONE,
  // bihariji.org's donate page pays a separate trust, not the temple's management committee. Never link it.
  'banke-bihari': NONE,
  // The e-hundi pages load only with scripts or did not answer. Not linked until confirmed.
  srisailam: NONE,
  omkareshwar: {
    donation: {
      status: 'online',
      url: 'https://shriomkareshwar.org/Donation.aspx',
      purposes: ['general', 'trustFund', 'annadanam'],
    },
    prasad: { status: 'delivery', url: 'https://shriomkareshwar.org/LadduMahaprasad.aspx' },
    trustWarningUrl: 'https://shriomkareshwar.org/Helpline.aspx',
  },
  amarnath: {
    donation: { status: 'online', url: 'https://jksasb.nic.in/donate_online.html', purposes: ['general'] },
    prasad: { status: 'not-found' },
  },

  // Jain tirths. Most listed pages are government or tourism pages, not the trust's own,
  // so they link no donation page. Only trusts whose own site we confirmed are linked.
  palitana: {
    donation: { status: 'online', url: 'https://anandjikalyanjipedhi.org/donation/', purposes: ['general', 'gaushala'] },
    prasad: { status: 'not-found' },
  },
  taranga: {
    // Seth Anandji Kalyanji Pedhi runs Tarangaji too; its one donation page covers all its tirths.
    donation: { status: 'online', url: 'https://anandjikalyanjipedhi.org/donation/', purposes: ['general'] },
    prasad: { status: 'not-found' },
  },
  nakoda: {
    donation: { status: 'online', url: 'https://www.nakodatirth.org/', purposes: ['general'], onHome: true },
    prasad: { status: 'not-found' },
  },
  // shreemahaveerji.com and shreebadebaba.com never say they are the trust's own site. Not linked until confirmed.
  'shri-mahavirji': NONE,
  'kundalpur-mp': NONE,
  'khajuraho-jain': NONE,
  girnar: NONE,
  shankheshwar: NONE,
  mahudi: NONE,
  ranakpur: NONE,
  dilwara: NONE,
  lodurva: NONE,
  'sammed-shikharji': NONE,
  pavapuri: NONE,
  'rajgir-kundalpur': NONE,
  hastinapur: NONE,
  shravanabelagola: NONE,
  moodbidri: NONE,
  kulpakji: NONE,
  sonagiri: NONE,
  bawangaja: NONE,
  muktagiri: NONE,
}

export function offeringsFor(templeId: string): TempleOfferings {
  return OFFERINGS[templeId] ?? NONE
}

/** Every link stored for a temple, for the address test. */
export function offeringLinks(entry: TempleOfferings): string[] {
  const links: string[] = []
  if (entry.donation.status !== 'not-confirmed') links.push(entry.donation.url)
  if (entry.prasad.status !== 'not-found') links.push(entry.prasad.url)
  if (entry.trustWarningUrl) links.push(entry.trustWarningUrl)
  return links
}
