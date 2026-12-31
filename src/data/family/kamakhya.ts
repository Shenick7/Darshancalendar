import type { FamilySheet } from './types'

/**
 * Family visit sheet for kamakhya, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const kamakhyaFamily: FamilySheet = {
  "templeId": "kamakhya",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [],
    "mobility": [
      {
        "text": "City buses run regularly to Kamakhya from most parts of Guwahati, and auto-rickshaws go there too.",
        "src": [
          1
        ]
      },
      {
        "text": "The sanctum is a cave reached by rock stairs.",
        "src": [
          1
        ]
      }
    ],
    "children": [],
    "food": [
      {
        "text": "Doors close at 1 PM for the cooked bhog offering to the goddess, which is then shared among devotees. The Devalaya does not say what the bhog contains.",
        "src": [
          0
        ]
      }
    ],
    "medical": [],
    "cloakroom": [],
    "footwear": [
      {
        "text": "The Devalaya's Ambubachi notice of 17 June 2026 said footwear must be left at marked camps on the approach road; none was allowed past the Main Entrance.",
        "src": [
          0
        ]
      }
    ],
    "water": []
  },
  "sources": [
    {
      "label": "Official home page (timings and notices), Maa Kamakhya Devalaya",
      "url": "https://maakamakhya.org/index",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Kamakhya Temple page, Directorate of Tourism, Government of Assam",
      "url": "https://tourism.assam.gov.in/node/92394",
      "kind": "government",
      "checkedOn": "2026-12-31"
    }
  ]
}
