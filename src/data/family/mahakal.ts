import type { FamilySheet } from './types'

/**
 * Family visit sheet for mahakal, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const mahakalFamily: FamilySheet = {
  "templeId": "mahakal",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [],
    "mobility": [],
    "children": [],
    "food": [
      {
        "text": "The temple's Annakshetra serves free satvik food to devotees every day, says MP Tourism. It gives no timings or location.",
        "src": [
          0
        ]
      }
    ],
    "medical": [],
    "cloakroom": [
      {
        "text": "Phones and cameras are not allowed inside; deposit them in the locker room before you enter. MP Tourism gives no location or fee.",
        "src": [
          1
        ]
      }
    ],
    "footwear": [],
    "water": []
  },
  "sources": [
    {
      "label": "Destination Ujjain page, Madhya Pradesh Tourism Board",
      "url": "https://www.mptourism.com/destination-ujjain.php",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Bhasm Aarti at Mahakaleshwar page, Madhya Pradesh Tourism Board",
      "url": "https://www.mptourism.com/bhasm-aarti-at-mahakaleshwar-and-ujjain.html",
      "kind": "government",
      "checkedOn": "2026-12-31"
    }
  ]
}
