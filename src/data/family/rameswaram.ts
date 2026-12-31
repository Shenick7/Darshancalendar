import type { FamilySheet } from './types'

/**
 * Family visit sheet for rameswaram, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const rameswaramFamily: FamilySheet = {
  "templeId": "rameswaram",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [],
    "mobility": [
      {
        "text": "HR&CE's 2019-20 policy note listed 3 battery cars at this temple. Newer official pages do not say if they still run, so ask at the temple office.",
        "src": [
          1
        ]
      }
    ],
    "children": [],
    "food": [
      {
        "text": "Free annadhanam is served all day here: the HR&CE extended its day-long annadhanam scheme to this temple in 2022-23.",
        "src": [
          0
        ]
      },
      {
        "text": "Prasadam is also given to devotees through the day; the HR&CE added this temple to that scheme in 2023-24.",
        "src": [
          0
        ]
      }
    ],
    "medical": [
      {
        "text": "The HR&CE lists a medical centre at Arulmigu Ramanathaswamy temple in its 2024-25 policy note.",
        "src": [
          0
        ]
      }
    ],
    "cloakroom": [],
    "footwear": [],
    "water": []
  },
  "sources": [
    {
      "label": "HR&CE Department Policy Note 2024-25, Government of Tamil Nadu",
      "url": "https://cms.tn.gov.in/cms_migrated/document/docfiles/hrce_e_pn_2024_25.pdf",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "HR&CE Department Policy Note 2019-20, Government of Tamil Nadu",
      "url": "https://kygcms.tn.gov.in/cms_migrated/document/docfiles/hrce_e_pn_2019_20.pdf",
      "kind": "government",
      "checkedOn": "2026-12-31"
    }
  ]
}
