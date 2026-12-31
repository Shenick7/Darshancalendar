import type { FamilySheet } from './types'

/**
 * Family visit sheet for palitana, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const palitanaFamily: FamilySheet = {
  "templeId": "palitana",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [
      {
        "text": "Elderly pilgrims who cannot climb can hire a doli; the pedhi runs an information centre near Jay Taleti for this (02848-253348).",
        "src": [
          0
        ]
      },
      {
        "text": "The Rampol gate on the hill closes at 5:00 pm (Kartik to Maha) or 5:30 pm (Phagun to Ashadh), so slower walkers need to start early enough to be down in time.",
        "src": [
          0
        ]
      }
    ],
    "mobility": [
      {
        "text": "The climb from Jay Taleti is 3,501 steps (3,303 to the Rampol gate, then 198 more), about 3.6 km.",
        "src": [
          0
        ]
      },
      {
        "text": "Dolis come in standard, chair and four-bearer types, booked near Jay Taleti. The pedhi gives no rates and says they change on rush and festival days.",
        "src": [
          0,
          1
        ]
      },
      {
        "text": "Bamboo walking sticks are available, with benches, rest stops and water points along the route.",
        "src": [
          0
        ]
      },
      {
        "text": "Some dharamshalas in Palitana town have lifts.",
        "src": [
          0
        ]
      }
    ],
    "children": [
      {
        "text": "Women helpers can be hired to carry small children or bags up the hill.",
        "src": [
          0,
          1
        ]
      }
    ],
    "food": [
      {
        "text": "No food or drink may be carried up the hill; the pedhi calls this strictly forbidden.",
        "src": [
          0,
          1
        ]
      },
      {
        "text": "Coming down, pilgrims are served bhata (pilgrim snack), tea and sugar water at the bhata hall at the foothill.",
        "src": [
          0,
          1
        ]
      },
      {
        "text": "The pedhi says about 50 Jain bhojanshalas run in Palitana; some serve ekasana, besana and ayambil meals and navkarshi breakfast.",
        "src": [
          0
        ]
      }
    ],
    "medical": [],
    "cloakroom": [],
    "footwear": [
      {
        "text": "The yatra is traditionally done barefoot; cloth shoes, chappals or mojdi are available if you need them.",
        "src": [
          0,
          1
        ]
      }
    ],
    "water": [
      {
        "text": "Drinking water points (parabs) and rest stops are built at short intervals along the climb.",
        "src": [
          0
        ]
      },
      {
        "text": "Boiled water is kept for tapasvis at the bhata hall at the foothill.",
        "src": [
          1
        ]
      }
    ]
  },
  "sources": [
    {
      "label": "Sheth Anandji Kalyanji Pedhi, Shatrunjaya (Palitana) tirth page, Gujarati",
      "url": "https://anandjikalyanjipedhi.org/tirth/shatrunjaya-palitana/",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Sheth Anandji Kalyanji Pedhi, Shatrunjaya (Palitana) tirth page, Hindi",
      "url": "https://anandjikalyanjipedhi.org/hi/tirth/shatrunjaya-palitana/",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    }
  ]
}
