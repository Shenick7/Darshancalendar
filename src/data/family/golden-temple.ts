import type { FamilySheet } from './types'

/**
 * Family visit sheet for golden-temple, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const goldenTempleFamily: FamilySheet = {
  "templeId": "golden-temple",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [
      {
        "text": "SGPC news posts say ONGC Foundation gave 3 battery vehicles for elderly people, children and others in need at Sri Harmandir Sahib, and Indian Oil gave 7 more.",
        "src": [
          6,
          7
        ]
      }
    ],
    "mobility": [],
    "children": [],
    "food": [
      {
        "text": "Guru Ka Langar, toward the eastern entrance, serves free food to everyone, of any religion, caste or nationality, 24 hours a day. SGPC says about 40,000 people eat daily.",
        "src": [
          0,
          3
        ]
      },
      {
        "text": "The langar meal is vegetarian, and people sit together in rows (pangat).",
        "src": [
          1,
          2
        ]
      }
    ],
    "medical": [
      {
        "text": "SGPC lists a dispensary within the precincts of Sri Guru Ram Das Niwas.",
        "src": [
          5
        ]
      }
    ],
    "cloakroom": [
      {
        "text": "Mata Ganga Ji Niwas has 300 lockers, with a security fee of Rs 20.",
        "src": [
          5
        ]
      }
    ],
    "footwear": [
      {
        "text": "You hand in your shoes as you enter the complex, then wash your feet if they are dirty.",
        "src": [
          4,
          8
        ]
      }
    ],
    "water": []
  },
  "sources": [
    {
      "label": "Around Sri Harmandir Sahib (Akal Takht, langar, niwas), SGPC official site (old)",
      "url": "https://old.sgpc.net/golden-temple/around.asp",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Sri Harmandir Sahib, Incredible India (Ministry of Tourism)",
      "url": "https://www.incredibleindia.gov.in/en/punjab/amritsar/sri-harmandir-sahib-golden-temple",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Sachkhand Sri Harmandir Sahib, Amritsar district administration",
      "url": "https://amritsar.nic.in/tourist-place/sri-harmandir-sahib/",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Sri Harmandir Sahib, Punjab Tourism (Govt of Punjab)",
      "url": "https://punjabtourism.punjab.gov.in/sri-harmandir-sahib.php",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Top Amritsar experiences, Incredible India (Ministry of Tourism)",
      "url": "https://www.incredibleindia.gov.in/en/punjab/amritsar/25-top-amritsar-experiences-you-must",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Sarai room booking information, SGPC official site",
      "url": "https://sgpc.net/sarai-info/",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "SGPC news: ONGC Foundation gives battery vehicles for Sri Harmandir Sahib",
      "url": "https://sgpc.net/%E0%A8%B8%E0%A9%B1%E0%A8%9A%E0%A8%96%E0%A9%B0%E0%A8%A1-%E0%A8%B8%E0%A9%8D%E0%A8%B0%E0%A9%80-%E0%A8%B9%E0%A8%B0%E0%A8%BF%E0%A8%AE%E0%A9%B0%E0%A8%A6%E0%A8%B0-%E0%A8%B8%E0%A8%BE%E0%A8%B9%E0%A8%BF-23/",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "SGPC news: Indian Oil gives 7 battery vehicles and 5 fans",
      "url": "https://sgpc.net/%E0%A8%87%E0%A9%B0%E0%A8%A1%E0%A9%80%E0%A8%85%E0%A8%A8-%E0%A8%86%E0%A8%87%E0%A8%B2-%E0%A8%95%E0%A8%BE%E0%A8%B0%E0%A8%AA%E0%A9%8B%E0%A8%B0%E0%A9%87%E0%A8%B8%E0%A8%BC%E0%A8%A8-%E0%A8%B5%E0%A9%B1/",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Sikh Rehat Maryada, Article V (Gurdwaras), SGPC",
      "url": "https://old.sgpc.net/rehat_maryada/section_three_chap_four.htm",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    }
  ]
}
