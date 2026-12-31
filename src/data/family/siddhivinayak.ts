import type { FamilySheet } from './types'

/**
 * Family visit sheet for siddhivinayak, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const siddhivinayakFamily: FamilySheet = {
  "templeId": "siddhivinayak",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [
      {
        "text": "The Trust names no senior or divyang queue. Its common-darshan stage beside the sanctum is meant for devotees who cannot wait hours in the queue, and the area around the sanctum is laid out as a sitting area.",
        "src": [
          0
        ]
      }
    ],
    "mobility": [],
    "children": [],
    "food": [],
    "medical": [],
    "cloakroom": [],
    "footwear": [
      {
        "text": "Leave footwear at the stand outside the temple entrance, the Trust's notice asks.",
        "src": [
          1
        ]
      }
    ],
    "water": []
  },
  "sources": [
    {
      "label": "Gabhara (sanctum) page, Shree Siddhivinayak Ganapati Temple Trust",
      "url": "https://www.siddhivinayak.org/gabhara/",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Home page notices, Shree Siddhivinayak Ganapati Temple Trust",
      "url": "https://www.siddhivinayak.org/",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    }
  ]
}
