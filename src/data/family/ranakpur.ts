import type { FamilySheet } from './types'

/**
 * Family visit sheet for ranakpur, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const ranakpurFamily: FamilySheet = {
  "templeId": "ranakpur",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [],
    "mobility": [],
    "children": [],
    "food": [
      {
        "text": "The pedhi's Ranakpur page lists a bhojanshala, a navkarshi house and a snack room (alpahar-griha) at the tirth. It gives no timings, prices or food rules.",
        "src": [
          0
        ]
      },
      {
        "text": "Incredible India says there are only one or two places to eat on the way from Kumbhalgarh, and suggests carrying some food on a day trip.",
        "src": [
          1
        ]
      }
    ],
    "medical": [
      {
        "text": "The pedhi's Ranakpur page lists a dispensary (davakhana) among the tirth's facilities; it gives no timings or doctor details.",
        "src": [
          0
        ]
      }
    ],
    "cloakroom": [],
    "footwear": [],
    "water": [
      {
        "text": "The pedhi lists drinking water stations near the garden, near the office, and in front of the main temple with a rest house.",
        "src": [
          0
        ]
      },
      {
        "text": "A room for boiled water is kept in the old dharamshala.",
        "src": [
          0
        ]
      }
    ]
  },
  "sources": [
    {
      "label": "Sheth Anandji Kalyanji Pedhi, Ranakpur tirth page, Hindi",
      "url": "https://anandjikalyanjipedhi.org/hi/tirth/ranakpur-tirth/",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Incredible India (Ministry of Tourism), Ranakpur Jain Temple",
      "url": "https://www.incredibleindia.gov.in/en/rajasthan/udaipur/must-visit-ranakpur-jain-temple",
      "kind": "government",
      "checkedOn": "2026-12-31"
    }
  ]
}
