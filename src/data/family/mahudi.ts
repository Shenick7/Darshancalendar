import type { FamilySheet } from './types'

/**
 * Family visit sheet for mahudi, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const mahudiFamily: FamilySheet = {
  "templeId": "mahudi",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [],
    "mobility": [],
    "children": [],
    "food": [
      {
        "text": "Pilgrims offer sukhdi to Ghantakarna Mahavir Dev. Gujarat Tourism says the custom is to eat it or give it away before leaving the premises, not to take it home.",
        "src": [
          0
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
      "label": "Gujarat Tourism, Mahudi Jain Temple",
      "url": "https://gujarattourism.com/central-zone/gandhinagar/mahudi-jain-temple.html",
      "kind": "government",
      "checkedOn": "2026-12-31"
    }
  ]
}
