import type { FamilySheet } from './types'

/**
 * Family visit sheet for vaishno-devi, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const vaishnoDeviFamily: FamilySheet = {
  "templeId": "vaishno-devi",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [
      {
        "text": "Pilgrims above 50 can book battery car seats online.",
        "src": [
          0
        ]
      },
      {
        "text": "The board says the yatra suits all ages, but elderly people, children and anyone with a medical condition should see a doctor first.",
        "src": [
          1,
          13
        ]
      },
      {
        "text": "The board strongly advises pilgrims with any medical problem not to use the stairs.",
        "src": [
          1
        ]
      }
    ],
    "mobility": [
      {
        "text": "Battery cars run on the alternate track from Inderprastha (Adhkuwari) and Manokamna Bhawan for infirm, sick and disabled pilgrims, subject to availability.",
        "src": [
          4
        ]
      },
      {
        "text": "The alternate track is 500 m shorter than the old one and no ponies are allowed on it.",
        "src": [
          4
        ]
      },
      {
        "text": "Ponies, pithoos and palkis are hired from registered contractors at Katra, Adhkuwari and Bhawan; approved rates are on boards along the track. Note the person's registration number.",
        "src": [
          1
        ]
      },
      {
        "text": "A helicopter flies from Katra to Sanjichhat, then it is about 2.5 km on foot; the Bhawan to Bhairon ropeway runs 9 am to 5 pm.",
        "src": [
          11,
          10
        ]
      }
    ],
    "children": [
      {
        "text": "Every pilgrim registers, without exception, and each gets a separate RFID card; the free accident cover is Rs 1 lakh for minors.",
        "src": [
          9
        ]
      },
      {
        "text": "Board refreshment units on the track keep infant milk, along with first aid and rain coats.",
        "src": [
          6
        ]
      }
    ],
    "food": [
      {
        "text": "Free langar runs round the clock at Tarakote, Sanjichhat and Bhairon ji.",
        "src": [
          8
        ]
      },
      {
        "text": "Board bhojanalayas (one at Adhkuwari, one at Sanjichhat, three at Bhawan) serve food on a no-profit basis; at Bhawan they are open round the clock and vegetarian.",
        "src": [
          6,
          3
        ]
      },
      {
        "text": "Non-vegetarian food is banned on the track, and board outlets are self-service.",
        "src": [
          1
        ]
      },
      {
        "text": "The board says most eating places in Katra serve pure vegetarian food without onion or garlic.",
        "src": [
          2
        ]
      }
    ],
    "medical": [
      {
        "text": "Katra has a block hospital and a 24-hour charitable dispensary run by the board; Banganga, Adhkuwari, Sanjichhat and Bhawan have basic care with oxygen cylinders and emergency drugs.",
        "src": [
          2
        ]
      },
      {
        "text": "Bhawan's board medical unit has an ICU and oxygen; advanced treatment is only in Jammu.",
        "src": [
          3
        ]
      },
      {
        "text": "Ambulances wait at Bhawan, Himkoti, Adhkuwari, Banganga and Niharika Katra. Shrine Board emergency number: 9797477777.",
        "src": [
          0
        ]
      },
      {
        "text": "Board refreshment units on the track also carry oxygen cylinders and first aid.",
        "src": [
          6
        ]
      }
    ],
    "cloakroom": [
      {
        "text": "Free cloak rooms are at all board guest houses in Katra, including Niharika and Shakti Bhawan at the bus stand and Trikuta Bhawan near YRC II. Check credentials before using private ones.",
        "src": [
          2,
          5
        ]
      },
      {
        "text": "At Bhawan, cloak rooms are free and open round the clock; leave your whole luggage at the Sridhar Bhawan cloak room before darshan.",
        "src": [
          5
        ]
      },
      {
        "text": "Only cash and chosen offerings go into the cave; belts, leather-strap watches, combs, pens, purses and handbags go to the cloak room.",
        "src": [
          12
        ]
      },
      {
        "text": "Mobile phones, video cameras and other electronics are not allowed on the track, so arrange to keep them before you start. Do not leave cash or jewellery in deposited bags.",
        "src": [
          5
        ]
      }
    ],
    "footwear": [
      {
        "text": "At Bhawan, leave shoes at the free cloak room at Gate No. 1, opposite the main queue complex.",
        "src": [
          5,
          12
        ]
      }
    ],
    "water": [
      {
        "text": "The board's track page lists 120 water points and about 20 water coolers from Banganga to Bhawan.",
        "src": [
          7
        ]
      },
      {
        "text": "Tarakote Marg has filtered water points, and the alternate track has drinking water points and a water cooler.",
        "src": [
          0,
          4
        ]
      },
      {
        "text": "Drinking water is available at Bhawan.",
        "src": [
          3
        ]
      }
    ]
  },
  "sources": [
    {
      "label": "Important information (legacy site), Shri Mata Vaishno Devi Shrine Board",
      "url": "https://legacy.maavaishnodevi.org/mustknow.aspx",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "General information (FAQ), Shri Mata Vaishno Devi Shrine Board",
      "url": "https://maavaishnodevi.org/faq",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Katra town and facilities (legacy site), Shri Mata Vaishno Devi Shrine Board",
      "url": "https://legacy.maavaishnodevi.org/katra-town-facilities.aspx",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Available at Bhawan (legacy site), Shri Mata Vaishno Devi Shrine Board",
      "url": "https://legacy.maavaishnodevi.org/available_at_bhawan.aspx",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Alternate track, Shri Mata Vaishno Devi Shrine Board",
      "url": "https://maavaishnodevi.org/blog/alternative-track",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Cloak rooms, Shri Mata Vaishno Devi Shrine Board",
      "url": "https://maavaishnodevi.org/blog/cloak-rooms",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Bhojanalayas and refreshment units, Shri Mata Vaishno Devi Shrine Board",
      "url": "https://www.maavaishnodevi.org/blog/bhojanalayasrefreshment-units",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Main track, Shri Mata Vaishno Devi Shrine Board",
      "url": "https://maavaishnodevi.org/blog/main-track",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Home page, Shri Mata Vaishno Devi Shrine Board",
      "url": "https://www.maavaishnodevi.org",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Yatra registration, Shri Mata Vaishno Devi Shrine Board",
      "url": "https://www.maavaishnodevi.org/blog/yatra-registration",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Travel services, Shri Mata Vaishno Devi Shrine Board",
      "url": "https://maavaishnodevi.org/causes/travel",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Vaishno Devi yatra, Incredible India (Ministry of Tourism)",
      "url": "https://www.incredibleindia.gov.in/en/jammu-and-kashmir/jammu/vaishno-devi-yatra-a-spiritual-journey-from-jammu",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Preparing for darshan (legacy site), Shri Mata Vaishno Devi Shrine Board",
      "url": "https://legacy.maavaishnodevi.org/preparing_for_darshans.aspx",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Do's and don'ts, Shri Mata Vaishno Devi Shrine Board",
      "url": "https://www.maavaishnodevi.org/blog/dos-donts",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    }
  ]
}
