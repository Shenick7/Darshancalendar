import type { FamilySheet } from './types'

/**
 * Family visit sheet for banke-bihari, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const bankeBihariFamily: FamilySheet = {
  "templeId": "banke-bihari",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [
      {
        "text": "Elderly and differently abled devotees can ask a sewa adhikari Goswami ji for darshan help, or fill the temple's darshan assistance form (up to 6 members).",
        "src": [
          0,
          1
        ]
      },
      {
        "text": "Assistance is subject to availability and may not be given on peak days. The temple asks elderly, differently abled and pregnant devotees to avoid them.",
        "src": [
          1,
          0
        ]
      }
    ],
    "mobility": [
      {
        "text": "Wheelchair assistance is outside Sneh Bihari Mandir: a helper takes you to darshan. The assistance form has a wheelchair option.",
        "src": [
          0,
          1
        ]
      },
      {
        "text": "The temple says wheelchairs are also offered at several spots by third-party vendors.",
        "src": [
          1
        ]
      },
      {
        "text": "Cars cannot reach the temple; park at one of the car parks in Vrindavan.",
        "src": [
          2
        ]
      }
    ],
    "children": [
      {
        "text": "Assisted darshan may be available for devotees with infants, toddlers and young children, through the same form.",
        "src": [
          1
        ]
      },
      {
        "text": "Families with small children are asked to avoid Ekadashi, Poornima, Amavasya, weekends, public holidays and festivals.",
        "src": [
          0,
          2
        ]
      }
    ],
    "food": [],
    "medical": [],
    "cloakroom": [
      {
        "text": "Mobile phones, electronic gadgets and umbrellas are not allowed. The temple's pages name no locker or deposit counter, so leave them behind.",
        "src": [
          3
        ]
      }
    ],
    "footwear": [
      {
        "text": "Footwear and leather items are not allowed in or around the temple. The temple's pages do not say where to leave shoes.",
        "src": [
          3
        ]
      }
    ],
    "water": []
  },
  "sources": [
    {
      "label": "Shri Banke Bihari Mandir website, FAQ",
      "url": "https://bihariji.org/public/FAQ.aspx",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Shri Banke Bihari Mandir website, Darshan page",
      "url": "https://bihariji.org/public/darshan.aspx",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Shri Banke Bihari Mandir website, How to Visit page",
      "url": "https://bihariji.org/public/visitTemple.aspx",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Shri Banke Bihari Mandir website, Do's and Don'ts",
      "url": "https://bihariji.org/public/DonNDonts.aspx",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    }
  ]
}
