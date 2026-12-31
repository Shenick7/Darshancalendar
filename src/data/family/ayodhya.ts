import type { FamilySheet } from './types'

/**
 * Family visit sheet for ayodhya, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const ayodhyaFamily: FamilySheet = {
  "templeId": "ayodhya",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [
      {
        "text": "PIB says the temple complex has ramps for elderly devotees.",
        "src": [
          0
        ]
      },
      {
        "text": "New India Samachar (Feb 2024) says ramps and lifts are provided for disabled and elderly devotees.",
        "src": [
          1
        ]
      }
    ],
    "mobility": [
      {
        "text": "Ram Lalla's ground-floor sanctum is reached by 32 steps through the Singh Dwar on the east side, so plan rests for seniors.",
        "src": [
          0
        ]
      },
      {
        "text": "The redeveloped Ayodhya Dham railway station has lifts and escalators.",
        "src": [
          2
        ]
      }
    ],
    "children": [
      {
        "text": "Ayodhya Dham railway station has child care rooms.",
        "src": [
          2
        ]
      }
    ],
    "food": [],
    "medical": [
      {
        "text": "PIB says the complex provides emergency medical aid.",
        "src": [
          0
        ]
      },
      {
        "text": "New India Samachar (Feb 2024) says the Visitor Facilitation Centre in the temple premises has medical facilities.",
        "src": [
          1
        ]
      }
    ],
    "cloakroom": [
      {
        "text": "The Visitor Facilitation Centre in the temple premises has lockers for visitors' luggage, per New India Samachar (Feb 2024).",
        "src": [
          1
        ]
      },
      {
        "text": "Arriving by train with bags? Ayodhya Dham station has cloak rooms.",
        "src": [
          2
        ]
      }
    ],
    "footwear": [],
    "water": []
  },
  "sources": [
    {
      "label": "Press Information Bureau, 'The Story of Ram Mandir' backgrounder (24 Nov 2025)",
      "url": "https://www.pib.gov.in/FeaturesDeatils.aspx?id=156167&NoteId=156167&ModuleId=2",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "New India Samachar (PIB), 1-15 Feb 2024, page 26 'Progress and Heritage' (PDF)",
      "url": "https://newindiasamachar.pib.gov.in/WriteReadData/Magazine/2024/Feb/M202402011.pdf",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Press Information Bureau, Ayodhya Dham Junction station inauguration (30 Dec 2023)",
      "url": "https://www.pib.gov.in/PressReleasePage.aspx?PRID=1991755",
      "kind": "government",
      "checkedOn": "2026-12-31"
    }
  ]
}
