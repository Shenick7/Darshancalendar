import type { FamilySheet } from './types'

/**
 * Family visit sheet for dwarka, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const dwarkaFamily: FamilySheet = {
  "templeId": "dwarka",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [],
    "mobility": [
      {
        "text": "The temple stands on a small hill reached by a flight of 56 steps, so plan for the climb.",
        "src": [
          0,
          1
        ]
      }
    ],
    "children": [],
    "food": [
      {
        "text": "The Devasthan Samiti says a Bhojnalaya (dining hall) project is being taken up from its repair and development fund. No location, hours or menu are published.",
        "src": [
          2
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
      "label": "Dwarkadhish Temple page, Incredible India (Ministry of Tourism)",
      "url": "https://www.incredibleindia.gov.in/en/gujarat/dwarka/dwarkadhish-temple",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Dwarkadhish Temple page, Devbhumi Dwarka district administration",
      "url": "https://devbhumidwarka.nic.in/tourist-place/dwarkadhish-temple/",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Administration page, Shree Dwarkadhish Devasthan Samiti",
      "url": "https://www.dwarkadhish.org/uncategorized/devasthan-samiti/",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    }
  ]
}
