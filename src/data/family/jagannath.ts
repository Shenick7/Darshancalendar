import type { FamilySheet } from './types'

/**
 * Family visit sheet for jagannath, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const jagannathFamily: FamilySheet = {
  "templeId": "jagannath",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [
      {
        "text": "In 2019 the Temple Administration told the Supreme Court that differently abled devotees would enter by the North Gate and view the deities from Bahara Katha, with a ramp under construction.",
        "src": [
          0
        ]
      },
      {
        "text": "It also told the Court (2019) that it had started steps to provide seating for old, aged and differently abled persons.",
        "src": [
          0
        ]
      }
    ],
    "mobility": [
      {
        "text": "For Rath Yatra 2026, East Coast Railway kept battery vehicles and wheelchairs at Puri station for senior citizens and Divyangjan (PIB, 15 Jul 2026).",
        "src": [
          1
        ]
      }
    ],
    "children": [],
    "food": [
      {
        "text": "Mahaprasad is sold to pilgrims at Ananda Bazar, as the Supreme Court recorded in its 2019 judgment.",
        "src": [
          0
        ]
      },
      {
        "text": "Do not bring cooked food from outside or any non-vegetarian food to the temple, says the Odisha Tourism advisory.",
        "src": [
          2
        ]
      }
    ],
    "medical": [
      {
        "text": "The Supreme Court's 2019 judgment lists a first-aid centre inside the shrine, open to all.",
        "src": [
          0
        ]
      }
    ],
    "cloakroom": [
      {
        "text": "Odisha Tourism's advisory says not to carry mobile phones, electronic gadgets, umbrellas or leather items into the temple.",
        "src": [
          2
        ]
      }
    ],
    "footwear": [
      {
        "text": "Footwear and leather items are not allowed in and around the temple premises, says the Odisha Tourism advisory.",
        "src": [
          2
        ]
      }
    ],
    "water": [
      {
        "text": "The Supreme Court's 2019 judgment records water purifiers installed at several places, including Ananda Bazar.",
        "src": [
          0
        ]
      }
    ]
  },
  "sources": [
    {
      "label": "Supreme Court of India, judgment of 4 Nov 2019 on the Shri Jagannath Temple's management",
      "url": "https://api.sci.gov.in/supremecourt/2018/21890/21890_2018_3_71_17910_Judgement_04-Nov-2019.pdf",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "PIB Bhubaneswar, East Coast Railway Rath Yatra arrangements, 15 Jul 2026",
      "url": "https://pib.gov.in/PressReleasePage.aspx?PRID=2285190",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Odisha Tourism religious sites advisory, on the Pravasi Bharatiya Divas 2025 site (Govt of India)",
      "url": "https://pbdindia.gov.in/religious-sites-advisory",
      "kind": "government",
      "checkedOn": "2026-12-31"
    }
  ]
}
