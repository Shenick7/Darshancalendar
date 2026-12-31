import type { FamilySheet } from './types'

/**
 * Family visit sheet for somnath, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const somnathFamily: FamilySheet = {
  "templeId": "somnath",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [
      {
        "text": "Wheelchairs and golf carts are kept at the temple's Main Gate for senior citizens and people with physical disabilities.",
        "src": [
          0
        ]
      }
    ],
    "mobility": [
      {
        "text": "There is a lift inside the temple premises.",
        "src": [
          0
        ]
      },
      {
        "text": "The Trust's Tirth Darshan bus leaves the Main Gate at 8:30 AM and 3:30 PM for nearby temples, for a small fee.",
        "src": [
          0
        ]
      }
    ],
    "children": [
      {
        "text": "All Trust guest houses have a cradle for infants, and extra beds can be had.",
        "src": [
          0,
          2
        ]
      },
      {
        "text": "At Sagar Darshan guest house, extra persons and children above 10 years are charged extra.",
        "src": [
          2
        ]
      }
    ],
    "food": [
      {
        "text": "The Trust serves free meals twice a day, morning and evening, under its Shree Somnath Prasad food scheme, started on 5 November 2021.",
        "src": [
          1
        ]
      },
      {
        "text": "The donation page calls the free dining hall Nishulk Bhojanalay (Annadan Mahadan). Official pages give no location, hours or menu.",
        "src": [
          3
        ]
      },
      {
        "text": "Each Trust guest house has a restaurant or bhojanalay with Gujarati, Punjabi and Chinese dishes and Indian thali. Sagar Darshan's restaurant closes at 11 PM.",
        "src": [
          0,
          2
        ]
      }
    ],
    "medical": [
      {
        "text": "The Trust offers physiotherapy at a nominal fee, and free dental and eye treatment on the first of every month, at two of its facilities. The page gives no address.",
        "src": [
          1
        ]
      }
    ],
    "cloakroom": [
      {
        "text": "Phones, cameras, smartwatches, laptops, tablets and calculators are not allowed inside. Keep them in the lockers at the Cloak Room, which is free.",
        "src": [
          0
        ]
      }
    ],
    "footwear": [
      {
        "text": "Footwear comes off before you enter. A free shoe house is next to the Cloak Room.",
        "src": [
          0
        ]
      }
    ],
    "water": [
      {
        "text": "The Trust says potable water from the Hiran Dam is supplied to its guest houses and the temple premises.",
        "src": [
          1
        ]
      }
    ]
  },
  "sources": [
    {
      "label": "FAQs, Shree Somnath Trust",
      "url": "https://somnath.org/faq/",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Social activities page, Shree Somnath Trust",
      "url": "https://somnath.org/social-activities/",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Pilgrim facilities page, Shree Somnath Trust",
      "url": "https://somnath.org/pilgrim-facilities",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Online pooja vidhi and donation page, Shree Somnath Trust",
      "url": "https://somnath.org/online-donation/",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    }
  ]
}
