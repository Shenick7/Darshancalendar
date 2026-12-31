import type { FamilySheet } from './types'

/**
 * Family visit sheet for shirdi, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const shirdiFamily: FamilySheet = {
  "templeId": "shirdi",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [],
    "mobility": [
      {
        "text": "An electric buggy donated on 26 January 2026 carries devotees within the temple premises; the Sansthan's notice says it is meant especially for elderly and disabled visitors.",
        "src": [
          2
        ]
      },
      {
        "text": "A free Sansthan bus runs round the clock between the temple and New Bhakta Niwas.",
        "src": [
          3
        ]
      },
      {
        "text": "Free Sansthan buses run regularly from the guest houses to the Prasadalaya via the temple.",
        "src": [
          1
        ]
      }
    ],
    "children": [
      {
        "text": "If anyone in your group goes missing, go to the announcement centre near Gate No. 3 or call Sansthan security on 02423-258888.",
        "src": [
          0
        ]
      }
    ],
    "food": [
      {
        "text": "Shri Sai Prasadalaya, behind Shirdi Police Station, serves dal, chapati, rice, two vegetables and a sweet. The ground-floor hall is free with a ticket from the counter; first-floor table halls cost Rs 50 per person.",
        "src": [
          1
        ]
      },
      {
        "text": "The Prasadalaya is open from 10:00 AM to 10:00 PM.",
        "src": [
          0
        ]
      },
      {
        "text": "Sansthan guest houses list a canteen at New Bhakta Niwas and a restaurant for devotees at Sai Ashram. The pages do not say what food is served.",
        "src": [
          4
        ]
      }
    ],
    "medical": [
      {
        "text": "First aid centres are near Gurusthan (Butti Wada), in the darshan queue and on the ground floor of Sai Niwas; any security guard can help.",
        "src": [
          0
        ]
      },
      {
        "text": "The Sansthan's two hospitals are open 24 hours: 02423-258666 / 258555.",
        "src": [
          0
        ]
      }
    ],
    "cloakroom": [
      {
        "text": "The darshan queue complex opened in October 2023 has air-conditioned cloakrooms, toilets, booking and prasad counters and an information centre.",
        "src": [
          5
        ]
      },
      {
        "text": "Sansthan lockers are available for a nominal charge.",
        "src": [
          0
        ]
      }
    ],
    "footwear": [],
    "water": [
      {
        "text": "An RO plant at the Prasadalaya supplies drinking water to devotees, at 2,500 litres an hour.",
        "src": [
          1
        ]
      }
    ]
  },
  "sources": [
    {
      "label": "FAQ page, Shri Saibaba Sansthan Trust",
      "url": "https://sai.org.in/en/faq",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Shri Sai Prasadalaya page, Shri Saibaba Sansthan Trust",
      "url": "https://sai.org.in/en/node/5930",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "News: electric buggy donated (26 Jan 2026), Shri Saibaba Sansthan Trust",
      "url": "https://sai.org.in/en/node/9022",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Accommodations page, Shri Saibaba Sansthan Trust",
      "url": "https://sai.org.in/en/accomodations",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Accommodation guide, Shri Saibaba Sansthan Trust",
      "url": "https://sai.org.in/en/node/26",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "PM's Shirdi visit (26 Oct 2023), Press Information Bureau",
      "url": "https://pib.gov.in/PressReleasePage.aspx?PRID=1971575",
      "kind": "government",
      "checkedOn": "2026-12-31"
    }
  ]
}
