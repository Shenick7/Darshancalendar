import type { FamilySheet } from './types'

/**
 * Family visit sheet for shravanabelagola, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const shravanabelagolaFamily: FamilySheet = {
  "templeId": "shravanabelagola",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [
      {
        "text": "Elderly pilgrims can hire a doli (palanquin) for the Vindhyagiri climb; it is a private service, so book ahead in festival season.",
        "src": [
          0,
          1
        ]
      },
      {
        "text": "The trust asks visitors to help elderly pilgrims and children on the steps and in crowds.",
        "src": [
          0
        ]
      }
    ],
    "mobility": [
      {
        "text": "Vindhyagiri has 600 or more stone steps, climbed barefoot; Karnataka Tourism puts it at 30 to 45 minutes at an easy pace.",
        "src": [
          0,
          1
        ]
      },
      {
        "text": "Chandragiri, about 500 m from Vindhyagiri, has roughly 200 to 250 steps, per the Hassan district tour plan.",
        "src": [
          2
        ]
      },
      {
        "text": "In March to May, avoid starting the climb after 10 AM, when the stone steps get very hot.",
        "src": [
          1
        ]
      }
    ],
    "children": [],
    "food": [
      {
        "text": "The trust's bhojanalaya serves pure food to devotees, 8:30 AM to 2:00 PM and 4:00 PM to 6:00 PM. No prices are listed.",
        "src": [
          0
        ]
      },
      {
        "text": "The Hassan district KSRTC tour plan includes a free meal (dasoha) at Sri Jain Math.",
        "src": [
          2
        ]
      },
      {
        "text": "There is no food on the hill and no shops on the way up.",
        "src": [
          0,
          1
        ]
      }
    ],
    "medical": [
      {
        "text": "The trust lists Sri Bahubali Hospitals and general medical camps among its activities; no first-aid point on the hill is named.",
        "src": [
          0
        ]
      }
    ],
    "cloakroom": [
      {
        "text": "Plastic is not allowed on the hill: deposit it at the trust office or throw it away before you climb. No cloak room or locker is listed.",
        "src": [
          0
        ]
      }
    ],
    "footwear": [
      {
        "text": "No footwear is allowed on the hill. Carry thick socks or a small towel for the hot stone; no official page names a shoe stand.",
        "src": [
          0,
          1
        ]
      }
    ],
    "water": [
      {
        "text": "Drinking water is available on the Vindhyagiri hilltop, but carry your own bottle for the climb.",
        "src": [
          0,
          1
        ]
      }
    ]
  },
  "sources": [
    {
      "label": "Shri Digambar Jain Matha Institutions Managing Committee, Shravanabelagola home page",
      "url": "https://shravanabelagola.org/",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Karnataka Tourism, Gomateshwara Monolith page",
      "url": "https://karnatakatourism.org/en/attractions/gommateshwara-monolith/",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Hassan district administration, KSRTC tour Package-07",
      "url": "https://hassan.nic.in/en/tour-package-07/",
      "kind": "government",
      "checkedOn": "2026-12-31"
    }
  ]
}
