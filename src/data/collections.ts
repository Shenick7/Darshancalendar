/**
 * Traditional pilgrim "collections" and which of their shrines have a page on Darshan Slot.
 *
 * Rule: membership is shown only where a government page says it, and each member names
 * that page. Shrines that are not on the site are counted, never named, because lists
 * differ on where some of them are. Checked 31 Dec 2026.
 */

export interface CollectionSource {
  /** English name of the publisher and page, shown as the source line. */
  label: string
  url: string
}

export type ShrineLabel = 'kedarnath' | 'badrinath'

export interface CollectionMember {
  templeId: string
  /** When one site entry covers two shrines, which one belongs to this collection. */
  shrine?: ShrineLabel
  source: CollectionSource
}

export interface SacredCollection {
  id: 'char-dham' | 'jyotirlinga'
  /** How many shrines the collection has in all. */
  total: number
  members: CollectionMember[]
}

export const COLLECTIONS_CHECKED_ON = '2026-12-31'

const II = 'Incredible India (Ministry of Tourism)'

const CHAR_DHAM_SOURCE: CollectionSource = {
  label: `${II}, Sri Jagannath Temple, Puri`,
  url: 'https://www.incredibleindia.gov.in/en/odisha/puri/sri-jagannath-temple',
}

export const COLLECTIONS: SacredCollection[] = [
  {
    id: 'char-dham',
    total: 4,
    members: [
      {
        templeId: 'kedarnath-badrinath',
        shrine: 'badrinath',
        source: { label: `${II}, Badrinath Temple`, url: 'https://incredibleindia.gov.in/en/uttarakhand/badrinath/badrinath-temple' },
      },
      { templeId: 'dwarka', source: CHAR_DHAM_SOURCE },
      { templeId: 'jagannath', source: CHAR_DHAM_SOURCE },
      { templeId: 'rameswaram', source: CHAR_DHAM_SOURCE },
    ],
  },
  {
    id: 'jyotirlinga',
    total: 12,
    members: [
      {
        templeId: 'somnath',
        source: {
          label: 'Press Information Bureau, "Somnath: The Eternal Flame of Bharat", 8 May 2026',
          url: 'https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/may/doc202658866001.pdf',
        },
      },
      { templeId: 'srisailam', source: { label: `${II}, Srisailam Temple`, url: 'https://www.incredibleindia.gov.in/en/andhra-pradesh/kurnool/srisailam-temple' } },
      { templeId: 'mahakal', source: { label: `${II}, Mahakaleshwar Temple`, url: 'https://www.incredibleindia.gov.in/en/madhya-pradesh/ujjain/mahakaleshwar-temple' } },
      { templeId: 'omkareshwar', source: { label: 'Madhya Pradesh Tourism, Omkareshwar', url: 'https://www.mptourism.com/destination-omkareshwar.php' } },
      {
        templeId: 'kedarnath-badrinath',
        shrine: 'kedarnath',
        source: { label: `${II}, Kedarnath`, url: 'https://www.incredibleindia.gov.in/en/uttarakhand/kedarnath' },
      },
      { templeId: 'kashi', source: { label: `${II}, Kashi Vishwanath Temple`, url: 'https://www.incredibleindia.gov.in/en/uttar-pradesh/varanasi/kashi-vishwanath-temple' } },
      {
        templeId: 'rameswaram',
        source: { label: 'Press Information Bureau, Ministry of Tourism release, 11 Dec 2021', url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=1780513' },
      },
    ],
  },
]

/** The collections a temple belongs to, for a badge on its card. */
export function collectionsFor(templeId: string): SacredCollection[] {
  return COLLECTIONS.filter((collection) => collection.members.some((member) => member.templeId === templeId))
}
