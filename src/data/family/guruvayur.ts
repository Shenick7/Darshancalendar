import type { FamilySheet } from './types'

/**
 * Family visit sheet for guruvayur, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const guruvayurFamily: FamilySheet = {
  "templeId": "guruvayur",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [
      {
        "text": "Incredible India lists special darshan queues for senior citizens among the temple's services. No official page we could read gives the age limit or timings.",
        "src": [
          0
        ]
      }
    ],
    "mobility": [],
    "children": [
      {
        "text": "The temple holds annaprasana, a baby's first rice-feeding ceremony, according to Incredible India.",
        "src": [
          0
        ]
      },
      {
        "text": "Children may wear shorts, as long as the upper body is left bare (Kerala Tourism dress-code FAQ).",
        "src": [
          2
        ]
      }
    ],
    "food": [
      {
        "text": "Incredible India lists annadanam dining halls among the temple's services.",
        "src": [
          0
        ]
      },
      {
        "text": "A Ministry of Culture (IGNCA) study of the temple notes that free meals are served from the temple kitchen.",
        "src": [
          1
        ]
      },
      {
        "text": "On Thiruvonam, the Onam sadya is served from 10 AM to 1 PM at Annalakshmi hall by the West Gate.",
        "src": [
          3
        ]
      }
    ],
    "medical": [],
    "cloakroom": [],
    "footwear": [
      {
        "text": "Footwear is not allowed inside the temple, per Kerala Tourism's dress-code FAQ. No official page we could read says where to leave it.",
        "src": [
          2
        ]
      }
    ],
    "water": []
  },
  "sources": [
    {
      "label": "Incredible India (Ministry of Tourism, Govt of India): Guruvayur Sri Krishna Temple",
      "url": "https://www.incredibleindia.gov.in/en/kerala/thrissur/guruvayur-sri-krishna-temple",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "IGNCA (Ministry of Culture): Ksetrasampada of Guruvayur Temple by P.R.G. Mathur",
      "url": "https://ignca.gov.in/ksetrasampada-of-guruvayur-temple-prg-mathur/",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Kerala Tourism (Govt of Kerala): FAQ on the Guruvayur temple dress code",
      "url": "https://www.keralatourism.org/faq/is-there-any-dress-code-for-guruvayur-temple",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Kerala Tourism (Govt of Kerala): Guruvayoor temple Onam sadya",
      "url": "https://www.keralatourism.org/onam/ona-sadya/guruvayoor-temple-sadya",
      "kind": "government",
      "checkedOn": "2026-12-31"
    }
  ]
}
