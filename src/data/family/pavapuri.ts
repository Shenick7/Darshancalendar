import type { FamilySheet } from './types'

/**
 * Family visit sheet for pavapuri, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const pavapuriFamily: FamilySheet = {
  "templeId": "pavapuri",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [],
    "mobility": [
      {
        "text": "The Jal Mandir stands in the lake and is reached on foot over a stone bridge about 600 feet long.",
        "src": [
          0
        ]
      }
    ],
    "children": [],
    "food": [
      {
        "text": "The trust says pure Jain food is served at its rasoda (bhojanshala) inside the temple premises. It gives no meal timings or prices.",
        "src": [
          1
        ]
      },
      {
        "text": "Groups travelling as a sangh are asked to tell the Tirth office in advance.",
        "src": [
          1
        ]
      }
    ],
    "medical": [],
    "cloakroom": [
      {
        "text": "No cloak room is listed. Leather belts, wallets and bags may not go into the temple, so leave them in your room.",
        "src": [
          1
        ]
      },
      {
        "text": "Bihar Tourism lists mobiles, cameras and gadgets as allowed at the Jal Mandir; the trust asks phones to be kept on silent.",
        "src": [
          2,
          1
        ]
      }
    ],
    "footwear": [
      {
        "text": "Footwear comes off before you enter the temple premises; no official page names a shoe stand or fee.",
        "src": [
          1,
          2
        ]
      }
    ],
    "water": []
  },
  "sources": [
    {
      "label": "Shree Jain Swetamber Bhandar Tirth Pawapuri, Jal Mandir page",
      "url": "https://www.pawapuritirth.org/jal-mandir.html",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Shree Jain Swetamber Bhandar Tirth Pawapuri, Plan Your Visit page",
      "url": "https://www.pawapuritirth.org/plan-your-visit.html",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Bihar Tourism, Jal Mandir Pawapuri destination page",
      "url": "https://tourism.bihar.gov.in/en/destinations/nalanda/jal-mandir-pawapuri",
      "kind": "government",
      "checkedOn": "2026-12-31"
    }
  ]
}
