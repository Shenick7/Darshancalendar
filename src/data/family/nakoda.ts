import type { FamilySheet } from './types'

/**
 * Family visit sheet for nakoda, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const nakodaFamily: FamilySheet = {
  "templeId": "nakoda",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [],
    "mobility": [
      {
        "text": "The climb to the Neminath tunk on the hill behind the complex is 530 paved steps in three stages: 225 steps, then 190, then 118.",
        "src": [
          0
        ]
      },
      {
        "text": "The Kala Bhairav shrine at Bhairav Bandh, outside the Suraj Pol gate, is up 28 marble steps.",
        "src": [
          1
        ]
      }
    ],
    "children": [],
    "food": [
      {
        "text": "The trust's bhojanshala serves breakfast in the morning, lunch at midday and a meal before evening; a bhatashala is also run.",
        "src": [
          2
        ]
      },
      {
        "text": "Sanghs can ask for a separate kitchen when booking, and cooking utensils are available at the tirth.",
        "src": [
          2
        ]
      }
    ],
    "medical": [
      {
        "text": "The trust runs a free allopathic hospital at the tirth for pilgrims, staff and nearby villagers, and a free Ayurvedic dispensary beside it.",
        "src": [
          3
        ]
      },
      {
        "text": "An ambulance is kept at the tirth to take patients elsewhere.",
        "src": [
          3
        ]
      }
    ],
    "cloakroom": [],
    "footwear": [],
    "water": []
  },
  "sources": [
    {
      "label": "Shri Nakoda Parshwanath Tirth trust, Neminath tunk page",
      "url": "https://www.nakodatirth.org/temple/%E0%A4%B6%E0%A5%8D%E0%A4%B0%E0%A5%80-%E0%A4%A8%E0%A5%87%E0%A4%AE%E0%A5%80%E0%A4%A8%E0%A4%BE%E0%A4%A5-%E0%A4%AD%E0%A4%97%E0%A4%B5%E0%A4%BE%E0%A4%A8-%E0%A4%9C%E0%A5%80-%E0%A4%95%E0%A5%80-%E0%A4%9F%E0%A5%82%E0%A4%82%E0%A4%95.html",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Shri Nakoda Parshwanath Tirth trust, Kala Bhairav temple page",
      "url": "https://www.nakodatirth.org/temple/%E0%A4%B6%E0%A5%8D%E0%A4%B0%E0%A5%80-%E0%A4%95%E0%A4%BE%E0%A4%B2%E0%A4%BE-%E0%A4%AD%E0%A5%88%E0%A4%B0%E0%A4%B5%E0%A4%9C%E0%A5%80-%E0%A4%95%E0%A4%BE-%E0%A4%AE%E0%A4%82%E0%A4%A6%E0%A4%BF%E0%A4%B0-.html",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Shri Nakoda Parshwanath Tirth trust, FAQ page",
      "url": "https://www.nakodatirth.org/faq.html",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Shri Nakoda Parshwanath Tirth trust, Nakoda Bhairav hospital page",
      "url": "https://www.nakodatirth.org/social-service/%E0%A4%A8%E0%A4%BE%E0%A4%95%E0%A5%8B%E0%A5%9C%E0%A4%BE-%E0%A4%AD%E0%A5%88%E0%A4%B0%E0%A4%B5-%E0%A4%9A%E0%A4%BF%E0%A4%95%E0%A4%BF%E0%A4%A4%E0%A5%8D%E0%A4%B8%E0%A4%BE%E0%A4%B2%E0%A4%AF.html",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    }
  ]
}
