import type { FamilySheet } from './types'

/**
 * Family visit sheet for dilwara, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const dilwaraFamily: FamilySheet = {
  "templeId": "dilwara",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [],
    "mobility": [],
    "children": [],
    "food": [
      {
        "text": "The bhojanshala inside the temple compound serves breakfast 8 to 9 AM, lunch 11:30 AM to 2 PM and dinner from 4:30 PM until sunset. The page does not say what kind of food it serves.",
        "src": [
          0
        ]
      }
    ],
    "medical": [],
    "cloakroom": [
      {
        "text": "Cameras, mobile phones and leather items are not allowed inside, says Incredible India. No official page we read describes a counter or locker to leave them at.",
        "src": [
          1
        ]
      }
    ],
    "footwear": [],
    "water": []
  },
  "sources": [
    {
      "label": "kppedhi.org (site naming Seth Kalyanji Parmanandji Pedhi, Sirohi; ownership not confirmed), Dilwara Jain Temple page",
      "url": "https://kppedhi.org/dilwara-jain-temple-mount-abu-sirohi/",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Incredible India (Ministry of Tourism), Dilwara Jain Temples page",
      "url": "https://www.incredibleindia.gov.in/en/rajasthan/mount-abu/dilwara-jain-temples",
      "kind": "government",
      "checkedOn": "2026-12-31"
    }
  ]
}
