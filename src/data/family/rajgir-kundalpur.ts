import type { FamilySheet } from './types'

/**
 * Family visit sheet for rajgir-kundalpur, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const rajgirKundalpurFamily: FamilySheet = {
  "templeId": "rajgir-kundalpur",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [
      {
        "text": "The state tourism corporation says Rajgir's roughly 26 hilltop Jain temples are hard to reach without trekking experience, so plan the climb carefully for elderly pilgrims.",
        "src": [
          0
        ]
      }
    ],
    "mobility": [
      {
        "text": "The Ratnagiri ropeway goes to the Vishwa Shanti Stupa; official pages do not say it serves the Jain hill temples.",
        "src": [
          0,
          1
        ]
      },
      {
        "text": "Chairlift: 8:30 AM to 4:30 PM (break 11:45 AM to 1 PM), ₹100 for Indians. Cabin: 9:45 AM to 4:30 PM (break 12:45 to 2 PM), ₹120, shut on the 2nd and 4th Tuesday.",
        "src": [
          0
        ]
      }
    ],
    "children": [
      {
        "text": "Children under 8 may not ride the single-seat chairlift; the eight-seat cabin ropeway takes anyone aged 3 and above.",
        "src": [
          0
        ]
      }
    ],
    "food": [
      {
        "text": "Veerayatan's Rajgir guest house has a bhojanalay serving vegetarian meals; its page gives no meal times or prices.",
        "src": [
          2
        ]
      }
    ],
    "medical": [
      {
        "text": "Veerayatan runs the Netra Jyoti Seva Mandiram eye hospital at Rajgir, with a dental unit and a diagnostic centre (CT, X-ray, ECG, lab).",
        "src": [
          2
        ]
      }
    ],
    "cloakroom": [
      {
        "text": "Bihar Tourism lists mobiles, cameras and gadgets as allowed at the Kundalpur Jain Mandir; no cloak room is listed.",
        "src": [
          3
        ]
      }
    ],
    "footwear": [],
    "water": []
  },
  "sources": [
    {
      "label": "Bihar State Tourism Development Corporation, Rajgir page",
      "url": "https://bstdc.bihar.gov.in/rajgir.htm",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Government of Bihar, Nalanda district page",
      "url": "https://betastate.bihar.gov.in/nalanda",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Veerayatan, Rajgir centre page",
      "url": "https://veerayatan.org/rajgir/",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Bihar Tourism, Jain Mandir Kundalpur destination page",
      "url": "https://tourism.bihar.gov.in/en/destinations/nalanda/jain-mandir-kundalpur",
      "kind": "government",
      "checkedOn": "2026-12-31"
    }
  ]
}
