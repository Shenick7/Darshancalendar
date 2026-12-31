import type { FamilySheet } from './types'

/**
 * Family visit sheet for khajuraho-jain, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const khajurahoJainFamily: FamilySheet = {
  "templeId": "khajuraho-jain",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [],
    "mobility": [
      {
        "text": "ASI lists parking among the facilities at the Parsvanatha temple.",
        "src": [
          1
        ]
      }
    ],
    "children": [],
    "food": [],
    "medical": [],
    "cloakroom": [
      {
        "text": "MP Tourism says luggage is not allowed inside the Khajuraho temples and asks visitors to leave it in the cloakroom. It does not say where the Jain complex's cloakroom is.",
        "src": [
          0
        ]
      }
    ],
    "footwear": [],
    "water": [
      {
        "text": "ASI lists drinking water and toilets among the facilities at the Parsvanatha temple.",
        "src": [
          1
        ]
      },
      {
        "text": "MP Tourism advises carrying water bottles on a Khajuraho temple visit.",
        "src": [
          0
        ]
      }
    ]
  },
  "sources": [
    {
      "label": "Madhya Pradesh Tourism, Jain Temples of Khajuraho",
      "url": "https://www.mptourism.com/jain-temples-of-khajuraho-madhya-pradesh-india.html",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Archaeological Survey of India, Jabalpur Circle, Parsvanatha Temple page",
      "url": "https://asijabalpur.gov.in/monuments-detail/parsvanatha-temple-31/index.html",
      "kind": "government",
      "checkedOn": "2026-12-31"
    }
  ]
}
