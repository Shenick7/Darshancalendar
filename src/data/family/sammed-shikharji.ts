import type { FamilySheet } from './types'

/**
 * Family visit sheet for sammed-shikharji, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const sammedShikharjiFamily: FamilySheet = {
  "templeId": "sammed-shikharji",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [],
    "mobility": [
      {
        "text": "The hill vandana is done on foot from Madhuban: about 9 km uphill from the base, roughly 18 km there and back.",
        "src": [
          0
        ]
      },
      {
        "text": "At its Madhuban dharamshala the Shaswat trust has a lift to the upper floors.",
        "src": [
          1
        ]
      }
    ],
    "children": [],
    "food": [
      {
        "text": "The Shaswat trust lists a modern bhojanalaya for pilgrims in Madhuban; its page gives no timings, menu or prices.",
        "src": [
          1
        ]
      },
      {
        "text": "Selling or eating non-veg food and liquor on Parasnath Hill is banned (PIB, 5 January 2023).",
        "src": [
          2
        ]
      }
    ],
    "medical": [
      {
        "text": "The Shaswat trust keeps an ambulance in Madhuban for pilgrims who fall sick and need urgent care.",
        "src": [
          1
        ]
      },
      {
        "text": "The same trust says it hands out free medicines in Madhuban when illnesses such as malaria spread.",
        "src": [
          1
        ]
      }
    ],
    "cloakroom": [],
    "footwear": [],
    "water": []
  },
  "sources": [
    {
      "label": "Office of the Chief Minister, Jharkhand, page on Parasnath",
      "url": "https://cm.jharkhand.gov.in/node/578",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Shree Digamber Jain Shaswat Teerathraj Sammed Shikhar Trust, home page",
      "url": "https://www.shikharjishaswat.org/",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "PIB, Ministry of Environment, Forest and Climate Change, release of 5 January 2023 on Sammed Shikharji Parvat Kshetra",
      "url": "https://pib.gov.in/PressReleasePage.aspx?PRID=1888910",
      "kind": "government",
      "checkedOn": "2026-12-31"
    }
  ]
}
