/**
 * Weather and route alerts for hill and forest shrines: links to the official pages that
 * publish them, nothing else.
 *
 * Owner's rule (31 Dec 2026): "Our data should be real and real-time. There is no room for
 * fake or unofficial things." So this file holds no forecast, no warning text and no guess.
 * Each entry is a page run by the India Meteorological Department (IMD), the National Disaster
 * Management Authority (NDMA), a state government or a shrine board, with the day it was added.
 * No free official feed could be read and tested from here, so the site shows the links and
 * the reader opens the page for the live text. scripts/check-sources.mjs opens every page four
 * times a day, only to flag one that stops loading (weather text changes all the time, so it
 * is not diffed and never reaches "What changed this week").
 *
 * Kept free of runtime imports so Node (the check and the tests) can load it directly.
 */

export type AlertKind = 'weather' | 'route' | 'all'

/**
 * season: IMD runs this page for the yatra season, so outside it the page can show an old
 * forecast. pdf: the page is a PDF bulletin with its own issue time printed on it.
 */
export type AlertNote = 'season' | 'pdf' | 'nowcast'

export interface AlertLink {
  /** Our own name for the page (never the page's words). */
  label: string
  url: string
  kind: AlertKind
  /** Who runs the page. */
  publisher: 'IMD' | 'NDMA' | 'state' | 'shrine board'
  notes?: AlertNote[]
  /** IST day the link was added or last confirmed against the publisher's own pages. */
  checkedOn: string
}

export interface HillAlerts {
  /** District and state as the official pages name them, for the intro line. */
  area: string
  links: AlertLink[]
}

/** The day these links were added. */
export const ALERTS_CHECKED_ON = '2026-12-31'
const C = ALERTS_CHECKED_ON

/** NDMA's Sachet portal: every official alert in India (IMD, state disaster authorities, CWC), by state. */
const SACHET: AlertLink = {
  label: 'NDMA Sachet, official alerts for your state',
  url: 'https://sachet.ndma.gov.in',
  kind: 'all',
  publisher: 'NDMA',
  checkedOn: C,
}

/** IMD Met Centre Amaravati: district nowcast warnings for Andhra Pradesh. */
const IMD_AMARAVATI: AlertLink = {
  label: 'IMD Amaravati, district warnings for Andhra Pradesh',
  url: 'https://mausam.imd.gov.in/imd_latest/contents/districtwisewarnings_mc.php?id=26',
  kind: 'weather',
  publisher: 'IMD',
  notes: ['nowcast'],
  checkedOn: C,
}

export const HILL_ALERTS: Record<string, HillAlerts> = {
  'kedarnath-badrinath': {
    area: 'Rudraprayag and Chamoli, Uttarakhand',
    links: [
      {
        label: 'IMD, Char Dham route nowcast (next 3 hours)',
        url: 'https://mausam.imd.gov.in/responsive/chardham_sector_nowcast.php',
        kind: 'weather',
        publisher: 'IMD',
        notes: ['nowcast', 'season'],
        checkedOn: C,
      },
      {
        label: 'IMD, Char Dham 7-day forecast',
        url: 'https://mausam.imd.gov.in/responsive/chardham_forecast.php',
        kind: 'weather',
        publisher: 'IMD',
        notes: ['season'],
        checkedOn: C,
      },
      {
        label: 'IMD Dehradun, Uttarakhand district forecast and 5-day warnings',
        url: 'https://mausam.imd.gov.in/dehradun/mcdata/DISTRICT_FORECAST.pdf',
        kind: 'weather',
        publisher: 'IMD',
        notes: ['pdf'],
        checkedOn: C,
      },
      {
        label: 'Uttarakhand Tourism, yatra registration and notices',
        url: 'https://registrationandtouristcare.uk.gov.in',
        kind: 'route',
        publisher: 'state',
        checkedOn: C,
      },
      {
        label: 'Uttarakhand State Disaster Management Authority',
        url: 'https://usdma.uk.gov.in',
        kind: 'route',
        publisher: 'state',
        checkedOn: C,
      },
      SACHET,
    ],
  },
  'vaishno-devi': {
    area: 'Reasi, Jammu and Kashmir',
    links: [
      {
        label: 'IMD, weather for the Mata Vaishno Devi Yatra (Jammu, Katra, track)',
        url: 'https://mausam.imd.gov.in/maa_vaishno_devi_yatra/',
        kind: 'weather',
        publisher: 'IMD',
        notes: ['nowcast'],
        checkedOn: C,
      },
      {
        label: 'Shrine Board, yatra notices',
        url: 'https://www.maavaishnodevi.org/home',
        kind: 'route',
        publisher: 'shrine board',
        checkedOn: C,
      },
      SACHET,
    ],
  },
  amarnath: {
    area: 'Anantnag and Ganderbal, Jammu and Kashmir',
    links: [
      {
        label: 'IMD, Amarnath Yatra weather map',
        url: 'https://mausam.imd.gov.in/amarnath',
        kind: 'weather',
        publisher: 'IMD',
        notes: ['season'],
        checkedOn: C,
      },
      {
        label: 'IMD, 7-day forecast for Amarnath Yatra stations',
        url: 'https://mausam.imd.gov.in/amarnath/amarnath_7dayfc.php',
        kind: 'weather',
        publisher: 'IMD',
        notes: ['season'],
        checkedOn: C,
      },
      {
        label: 'Shrine Board, yatra advisory',
        url: 'https://jksasb.nic.in/Yatra-Advisory.html',
        kind: 'route',
        publisher: 'shrine board',
        checkedOn: C,
      },
      SACHET,
    ],
  },
  sabarimala: {
    area: 'Pathanamthitta, Kerala',
    links: [
      {
        label: 'IMD Thiruvananthapuram, Sabarimala forecast for Sannidhanam, Pamba, Nilakkal (PDF)',
        url: 'https://mausam.imd.gov.in/thiruvananthapuram/mcdata/sabarimala_forecast.pdf',
        kind: 'weather',
        publisher: 'IMD',
        notes: ['season'],
        checkedOn: C,
      },
      {
        label: 'IMD Thiruvananthapuram, district warnings for Kerala',
        url: 'https://mausam.imd.gov.in/imd_latest/contents/districtwisewarnings_mc.php?id=4',
        kind: 'weather',
        publisher: 'IMD',
        notes: ['nowcast'],
        checkedOn: C,
      },
      {
        label: 'Government of Kerala, Sabarimala press releases',
        url: 'https://sabarimala.kerala.gov.in/press-release.php',
        kind: 'route',
        publisher: 'state',
        checkedOn: C,
      },
      {
        label: 'Kerala Police, Sabarimala pilgrim system',
        url: 'https://keralapolice.gov.in/page/sabarimala-pilgrim-management-system',
        kind: 'route',
        publisher: 'state',
        checkedOn: C,
      },
      SACHET,
    ],
  },
  srisailam: {
    area: 'Nandyal, Andhra Pradesh',
    links: [IMD_AMARAVATI, SACHET],
  },
  tirumala: {
    area: 'Tirupati, Andhra Pradesh',
    links: [IMD_AMARAVATI, SACHET],
  },
}

export function hillAlertsFor(templeId: string): HillAlerts | undefined {
  return HILL_ALERTS[templeId]
}

/** Every alert page once, for the four-a-day check (readability only). */
export function alertWatchList(): Array<{ url: string; label: string; temples: string[] }> {
  const byUrl = new Map<string, { url: string; label: string; temples: string[] }>()
  for (const [templeId, entry] of Object.entries(HILL_ALERTS)) {
    for (const link of entry.links) {
      const item = byUrl.get(link.url) ?? { url: link.url, label: link.label, temples: [] }
      item.temples.push(templeId)
      byUrl.set(link.url, item)
    }
  }
  return [...byUrl.values()]
}
