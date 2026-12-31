import type { FamilySheet } from './types'

/**
 * Family visit sheet for sabarimala, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const sabarimalaFamily: FamilySheet = {
  "templeId": "sabarimala",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [
      {
        "text": "Kerala Tourism's pilgrim guide says there are dedicated entry points, wheelchair rentals and resting areas for elderly and disabled visitors. It gives no places, fees or hours.",
        "src": [
          5
        ]
      },
      {
        "text": "On 27-28 Dec 2026 the district administration asked that children and elderly pilgrims be given special consideration.",
        "src": [
          4
        ]
      }
    ],
    "mobility": [
      {
        "text": "Pamba to the Sannidhanam is about 4.5 km on foot, roughly 2.5 to 3.5 hours, via Swami Ayyappan Road and Marakkoottam.",
        "src": [
          3
        ]
      },
      {
        "text": "If you hire a dolly (carried chair), pay only at the Devaswom counter, keep the receipt and pay no one extra.",
        "src": [
          1
        ]
      },
      {
        "text": "On the climb, rest about 5 minutes after every 10 minutes of walking.",
        "src": [
          1
        ]
      },
      {
        "text": "A KSRTC chain bus runs round the clock between Nilakkal base camp and Pamba, about 22 km.",
        "src": [
          3,
          6
        ]
      }
    ],
    "children": [
      {
        "text": "Children, elderly pilgrims and malikappurams should wear an ID card around the neck with address and contact numbers.",
        "src": [
          1
        ]
      },
      {
        "text": "If someone is separated from the group, report at any police aid post. The Sabari Portal also has a Report a Missing Person / Item service.",
        "src": [
          1,
          3
        ]
      }
    ],
    "food": [
      {
        "text": "Free annadanam: breakfast, lunch and dinner at the Sannidhanam, with annadanam mandapams at Pamba and Nilakkal. The page lists vegetarian counters.",
        "src": [
          0
        ]
      },
      {
        "text": "The main annadanam mandapam, behind the Malikappuram temple, serves free food 24 hours a day and can feed over 2 lakh pilgrims daily.",
        "src": [
          0
        ]
      },
      {
        "text": "Buy food only from licensed outlets. The district's Sabari Portal publishes official maximum prices for food.",
        "src": [
          1,
          3
        ]
      }
    ],
    "medical": [
      {
        "text": "Cardiology centres are at Pamba, Neelimala, Appachimedu and the Sannidhanam; use the medical centres and oxygen parlours on the route if needed.",
        "src": [
          2,
          1
        ]
      },
      {
        "text": "Pamba and Nilakkal each have two mobile medical units for emergencies. Referral hospitals: Medical College Hospital Kottayam and General Hospital Pathanamthitta.",
        "src": [
          2
        ]
      },
      {
        "text": "Government hospital phones: Sannidhanam 04735-202101, Pamba 04735-203318.",
        "src": [
          0
        ]
      },
      {
        "text": "Emergency Health Control Room, Pampa (ambulance, toll free): 04735 203232. Emergency: 112.",
        "src": [
          3
        ]
      }
    ],
    "cloakroom": [
      {
        "text": "Cloak rooms are available at the Nilakkal base camp, says the district's Sabari Portal. No fee is given.",
        "src": [
          3
        ]
      }
    ],
    "footwear": [],
    "water": [
      {
        "text": "Drinking water taps: 404 at Pamba, 306 at the Sannidhanam, 1,200 at Nilakkal. Chukku (dry ginger) water counters: 3, 40 and 8.",
        "src": [
          0
        ]
      },
      {
        "text": "Water and light snacks are given to pilgrims waiting in queues at Sharamkuthi, Sabari Peedam and Marakkoottam, and at Nilakkal and Pamba.",
        "src": [
          3
        ]
      }
    ]
  },
  "sources": [
    {
      "label": "Pilgrim Facilities, Government of Kerala official Sabarimala site",
      "url": "https://sabarimala.kerala.gov.in/pilgrim-facilities.php",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Dos and Don'ts, Government of Kerala official Sabarimala site",
      "url": "https://sabarimala.kerala.gov.in/do-dont",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Health Care Centres, Government of Kerala official Sabarimala site",
      "url": "https://sabarimala.kerala.gov.in/health-care-centres",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Sabari Portal home page, District Administration Pathanamthitta",
      "url": "https://sabariportaldcpta.in/index.php",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Press releases (28 and 30 Dec 2026), Government of Kerala official Sabarimala site",
      "url": "https://sabarimala.kerala.gov.in/press-release.php",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Sabarimala Temple pilgrim guide (e-brochure), Kerala Tourism, Government of Kerala",
      "url": "https://keralatourism.org/ebrochures/sabarimala-temple/71/2",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "How to Reach, Government of Kerala official Sabarimala site",
      "url": "https://sabarimala.kerala.gov.in/howtoreach.php?lang=en",
      "kind": "government",
      "checkedOn": "2026-12-31"
    }
  ]
}
