import type { FamilySheet } from './types'

/**
 * Family visit sheet for girnar, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const girnarFamily: FamilySheet = {
  "templeId": "girnar",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [],
    "mobility": [
      {
        "text": "Per the pedhi's Girnar page, the Jain temple group comes after about 4,000 steps, two to three hours of climbing; most people take 5 to 8 hours for the whole hill.",
        "src": [
          0
        ]
      },
      {
        "text": "A ropeway has run since 24 October 2020 from the Bhavnath foothills to the Ambaji temple: 2.3 km in about 7 to 8 minutes, eight people to a cabin.",
        "src": [
          1,
          2
        ]
      }
    ],
    "children": [],
    "food": [
      {
        "text": "The pedhi's page says free meals are arranged for every pilgrim at Kamandalkund on the hill, about 350 steps down on the left after the fifth tonk. It does not say who runs it.",
        "src": [
          0
        ]
      }
    ],
    "medical": [],
    "cloakroom": [],
    "footwear": [],
    "water": [
      {
        "text": "On the route down from Sahasavan, a drinking water stand (pyau) sits under a Rayan tree after about 1,800 steps.",
        "src": [
          0
        ]
      }
    ]
  },
  "sources": [
    {
      "label": "Sheth Anandji Kalyanji Pedhi site, Girnar (Junagadh) tirth page, Hindi (Sheth Devchand Laxmichand Pedhi, Girnar Tirth)",
      "url": "https://anandjikalyanjipedhi.org/hi/tirth/girnar-junagadh/",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "PIB New India Samachar, Dec 2025 issue, page 26 (Girnar ropeway)",
      "url": "https://newindiasamachar.pib.gov.in/WriteReadData/flipbook/2025/Dec/2nd/English/files/basic-html/page26.html",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "PIB New India Samachar, Jan 2023 issue, page 23 (Girnar ropeway)",
      "url": "https://newindiasamachar.pib.gov.in/WriteReadData/flipbook/2023/Jan/1st/English/files/basic-html/page23.html",
      "kind": "government",
      "checkedOn": "2026-12-31"
    }
  ]
}
