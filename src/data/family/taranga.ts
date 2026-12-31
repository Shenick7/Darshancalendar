import type { FamilySheet } from './types'

/**
 * Family visit sheet for taranga, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const tarangaFamily: FamilySheet = {
  "templeId": "taranga",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [],
    "mobility": [
      {
        "text": "A paved road runs from the foot of the hill up to the tirth's entrance, so vehicles can drive all the way; no climb is needed to reach the main temple.",
        "src": [
          0
        ]
      },
      {
        "text": "The tonks Kotishila and Mokshbari are each about half a mile from the main temple on foot; the pedhi says it has repaired the paths and steps to them.",
        "src": [
          0
        ]
      }
    ],
    "children": [],
    "food": [
      {
        "text": "The tirth has a bhojanshala serving meals, with a canteen for snacks and a bhatakhata arrangement. It is run by an independent trust; no timings or prices are published.",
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
      "label": "Sheth Anandji Kalyanji Pedhi, Tarangaji tirth page, Gujarati",
      "url": "https://anandjikalyanjipedhi.org/tirth/tarangaji-tirth/",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    }
  ]
}
