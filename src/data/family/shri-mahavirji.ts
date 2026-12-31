import type { FamilySheet } from './types'

/**
 * Family visit sheet for shri-mahavirji, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const shriMahavirjiFamily: FamilySheet = {
  "templeId": "shri-mahavirji",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [],
    "mobility": [
      {
        "text": "The kshetra committee runs a free bus between Shri Mahaveerji railway station (about 7 km away) and the kshetra, and arranges pick-up from the bus stand.",
        "src": [
          0
        ]
      },
      {
        "text": "Most of the trust's 14 dharamshalas and yatri niwas are within about 100 m of the Katla main gate.",
        "src": [
          1
        ]
      },
      {
        "text": "The Navagraha temple at the Kamal Mandir, across the Gambhir river, is reached by 20 steps.",
        "src": [
          2
        ]
      }
    ],
    "children": [],
    "food": [
      {
        "text": "Annapurna Bhojanalay (Vaishali Yatri Niwas campus, 400 seats) serves 10 AM to 1:30 PM and 5 PM until sunset, at a reasonable price; no night meals.",
        "src": [
          3
        ]
      },
      {
        "text": "Its food follows Jain rules: no onion, garlic, potato or other root vegetables, and no green leafy vegetables on Ashtami and Chaturdashi.",
        "src": [
          3
        ]
      },
      {
        "text": "Suruchi Alpahar Griha, east of the temple in the Katla campus, serves Jain-style snacks and tea on a no-profit basis: 6 to 11 AM, 2 to 5 PM and 6 to 10 PM.",
        "src": [
          3
        ]
      }
    ],
    "medical": [
      {
        "text": "Shri Mahaveer Digambar Jain Ayurvedic Dispensary has served pilgrims, locals and monks since 1930.",
        "src": [
          4
        ]
      },
      {
        "text": "The trust's Smt. Chandravali Siddhomal Jain Hospital and Maternity Home has a physician, X-ray, ultrasound and an ambulance.",
        "src": [
          4
        ]
      },
      {
        "text": "The committee also runs a yoga and naturopathy institute, since 1986, with stay-in treatment.",
        "src": [
          4
        ]
      }
    ],
    "cloakroom": [],
    "footwear": [],
    "water": [
      {
        "text": "The trust has installed a large RO system so that pilgrims get pure drinking water.",
        "src": [
          3
        ]
      }
    ]
  },
  "sources": [
    {
      "label": "Shree Mahaveerji Trust, How to Reach page",
      "url": "https://www.shreemahaveerji.com/howToReach",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Shree Mahaveerji Trust, Dharamshalas page",
      "url": "https://www.shreemahaveerji.com/dharmshalas",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Shree Mahaveerji Trust, Kamal Mandir page",
      "url": "https://www.shreemahaveerji.com/kamalMandir",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Shree Mahaveerji Trust, Food Facility page",
      "url": "https://www.shreemahaveerji.com/foodFacility",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Shree Mahaveerji Trust, Health care (Chikitsa) page",
      "url": "https://www.shreemahaveerji.com/chikitsa",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    }
  ]
}
