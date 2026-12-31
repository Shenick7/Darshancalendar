import type { FamilySheet } from './types'

/**
 * Family visit sheet for srisailam, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const srisailamFamily: FamilySheet = {
  "templeId": "srisailam",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [],
    "mobility": [],
    "children": [],
    "food": [
      {
        "text": "The central PRASHAD project, opened on 26 Dec 2022, added a food court at the temple complex, along with a tourist amenity centre and toilets.",
        "src": [
          0
        ]
      },
      {
        "text": "Non-vegetarian food, alcohol and smoking are banned everywhere in the Srisailam kshetram, not only inside the temple.",
        "src": [
          1
        ]
      }
    ],
    "medical": [],
    "cloakroom": [],
    "footwear": [],
    "water": []
  },
  "sources": [
    {
      "label": "PIB, Ministry of Tourism: PRASHAD project at Srisailam, 26 Dec 2022",
      "url": "https://pib.gov.in/PressReleasePage.aspx?PRID=1886732",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "AP Endowments temple portal (tms.ap.gov.in): Srisailam Devasthanam general information and visitor guidelines",
      "url": "https://tms.ap.gov.in/SSLBMS/cnt/GeneralInfo",
      "kind": "government",
      "checkedOn": "2026-12-31"
    }
  ]
}
