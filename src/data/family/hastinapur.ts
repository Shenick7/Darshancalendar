import type { FamilySheet } from './types'

/**
 * Family visit sheet for hastinapur, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const hastinapurFamily: FamilySheet = {
  "templeId": "hastinapur",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [],
    "mobility": [
      {
        "text": "The Shwetambar trust's Sanghvi Rugnathmal Samarthmal Doshi Dharamshala is a three-storey building with a lift and air-conditioned rooms.",
        "src": [
          0
        ]
      },
      {
        "text": "The temples are spread over separate campuses, and the Shwetambar Charan Mandir (Nishiyaji) is about 2 km north of the Shwetambar temple.",
        "src": [
          1,
          0
        ]
      }
    ],
    "children": [],
    "food": [
      {
        "text": "The Shwetambar trust's bhojanshala serves free food to all visitors; its page gives no timings or menu.",
        "src": [
          0
        ]
      },
      {
        "text": "Kailash Parvat (Digambar) has its own bhojanshala and Yatri Niwas, per UP Tourism.",
        "src": [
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
      "label": "Shri Hastinapur Jain Shwetambar Tirth Trust, temple premises and facilities page",
      "url": "https://hastinapurjainshwetambertirth.in/english/mandir-parisar-vyavstha-kendr.php",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Uttar Pradesh Tourism, Hastinapur page",
      "url": "https://uptourism.gov.in/en/article/hastinapur",
      "kind": "government",
      "checkedOn": "2026-12-31"
    }
  ]
}
