import type { FamilySheet } from './types'

/**
 * Family visit sheet for amarnath, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const amarnathFamily: FamilySheet = {
  "templeId": "amarnath",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [
      {
        "text": "Adults above 70 are not allowed on the yatra; there is no exemption.",
        "src": [
          1,
          2
        ]
      },
      {
        "text": "The board warns that elderly pilgrims are more at risk of hypothermia at the high camps. Keep head and feet covered at night.",
        "src": [
          3
        ]
      }
    ],
    "mobility": [
      {
        "text": "Pilgrims walk or use ponies or palkis; ponies, pithus and palkis are hired at the yatra camps and at digital prepaid counters on the route.",
        "src": [
          4,
          0
        ]
      },
      {
        "text": "For the 2026 yatra, J&K Government Order No. 321-HOME of 1 June 2026 made the route a no-flying zone from 1 July 2026, so no helicopters ran. Check notices for 2027.",
        "src": [
          4
        ]
      },
      {
        "text": "Travel in a group and keep your pony or porter in sight.",
        "src": [
          1
        ]
      }
    ],
    "children": [
      {
        "text": "Children below 13 are not allowed on the yatra.",
        "src": [
          1,
          2
        ]
      },
      {
        "text": "Women more than six weeks pregnant are not allowed.",
        "src": [
          2
        ]
      },
      {
        "text": "If anyone in your group goes missing, go to the police at once and ask for a public address announcement at the yatra camp.",
        "src": [
          2,
          1
        ]
      }
    ],
    "food": [
      {
        "text": "Free food is served at langars across the yatra area; societies and NGOs also give free food and refreshments along both routes.",
        "src": [
          1,
          0
        ]
      },
      {
        "text": "Langars, stalls and shops must follow the board's vegetarian menu, such as dal, rice, khichri, roti, idli, poha and kheer. All non-veg food is banned.",
        "src": [
          3
        ]
      },
      {
        "text": "Fried and fast food, cold drinks, halwa, jalebi and other sweets are on the banned list too.",
        "src": [
          3
        ]
      }
    ],
    "medical": [
      {
        "text": "The J&K Health and Medical Education Department, with NGOs, the Army and CAPF, sets up base hospitals, emergency aid centres, oxygen booths and ambulances along the route.",
        "src": [
          0
        ]
      },
      {
        "text": "The board says there is a medical facility every 2 km. At any sign of altitude sickness, go down and get medical help.",
        "src": [
          3,
          1
        ]
      },
      {
        "text": "Mountain Rescue Teams are posted along the route. In an emergency, contact the nearest Camp Director, MRT or Control Room.",
        "src": [
          2,
          1
        ]
      },
      {
        "text": "The board advises bringing portable oxygen in case of breathing trouble.",
        "src": [
          2,
          3
        ]
      }
    ],
    "cloakroom": [
      {
        "text": "Cloak rooms are open at several camps and at the Holy Cave during the yatra.",
        "src": [
          0
        ]
      },
      {
        "text": "The board's cloak room page names the Nunwan and Holy Cave camps, charged per 24 hours or part of it; it shows the fees as 'to be updated soon'.",
        "src": [
          5
        ]
      }
    ],
    "footwear": [],
    "water": [
      {
        "text": "Societies and NGOs give free drinking water along both routes during the yatra.",
        "src": [
          0
        ]
      },
      {
        "text": "The board tells langars to serve plain water in large quantities; drink about 5 litres of fluid a day.",
        "src": [
          3,
          2
        ]
      }
    ]
  },
  "sources": [
    {
      "label": "Other services, Shri Amarnathji Shrine Board",
      "url": "https://jksasb.nic.in/Other-Services.html",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Useful information and tips, Shri Amarnathji Shrine Board",
      "url": "https://www.jksasb.nic.in/information_tips.html",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Health advisory, Shri Amarnathji Shrine Board",
      "url": "https://jksasb.nic.in/Yatra-Advisory.html",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Advisory to avoid hypothermia and food menu, Shri Amarnathji Shrine Board",
      "url": "https://jksasb.nic.in/HealthAdvisory.html",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Home page notices (2026), Shri Amarnathji Shrine Board",
      "url": "https://jksasb.nic.in/",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Cloak room and parking, Shri Amarnathji Shrine Board",
      "url": "https://www.jksasb.nic.in/cloakroom.html",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    }
  ]
}
