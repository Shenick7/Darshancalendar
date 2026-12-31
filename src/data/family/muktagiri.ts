import type { FamilySheet } from './types'

/**
 * Family visit sheet for muktagiri, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const muktagiriFamily: FamilySheet = {
  "templeId": "muktagiri",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [
      {
        "text": "The trust offers a paid doli (palanquin) from the foothill for senior citizens, differently-abled and unwell pilgrims. Arrange it through the kshetra office.",
        "src": [
          0,
          1
        ]
      }
    ],
    "mobility": [
      {
        "text": "The vandana climb is about 250 to 300 paved steps, with safety railings on both sides.",
        "src": [
          0,
          1
        ]
      },
      {
        "text": "Darshan of all the temples is possible only from 6:00 AM to 3:00 PM, so start the climb in the morning.",
        "src": [
          0,
          1
        ]
      }
    ],
    "children": [],
    "food": [
      {
        "text": "The trust's bhojanshala serves sattvic food made in line with the Jain Agams: breakfast 8:00-9:30 AM, lunch 11:00 AM-1:30 PM, evening meal before sunset.",
        "src": [
          0,
          1
        ]
      },
      {
        "text": "No meals are served at night, so finish dinner before sunset. Meal prices are not published.",
        "src": [
          0,
          1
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
      "label": "Shri Muktagiri Digambar Jain Siddhakshetra trust, Pilgrim guide (English)",
      "url": "https://muktagiri.org/en/pilgrim-guide",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Shri Muktagiri Digambar Jain Siddhakshetra trust, Pilgrim guide (Hindi)",
      "url": "https://muktagiri.org/pilgrim-guide",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    }
  ]
}
