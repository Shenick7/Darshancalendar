import type { FamilySheet } from './types'

/**
 * Family visit sheet for kashi, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const kashiFamily: FamilySheet = {
  "templeId": "kashi",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [
      {
        "text": "Sugam Darshan (Rs 300 a person) is meant for divyang devotees and those short of time: a Shastri takes you past the queue. Shastris are allotted at the helpdesk near Shapuri Mall.",
        "src": [
          0,
          1
        ]
      },
      {
        "text": "Same-day Sugam Darshan is booked only at the helpdesk counter, not by phone, and is not given during aartis or on special days.",
        "src": [
          1
        ]
      },
      {
        "text": "PIB says the Dham has special arrangements for the movement of divyang and elderly devotees.",
        "src": [
          3
        ]
      }
    ],
    "mobility": [
      {
        "text": "The Dham was built with ramps and escalators for elderly and divyang visitors.",
        "src": [
          4,
          3
        ]
      }
    ],
    "children": [
      {
        "text": "Children under 12 need no ticket for the aartis or Sugam Darshan.",
        "src": [
          1,
          2
        ]
      }
    ],
    "food": [
      {
        "text": "The Trust's Prasadam Restaurant, on the ground floor of the Ganga Darshan guest house, serves snacks, tea, coffee and a veg thali with no onion and no garlic.",
        "src": [
          5,
          6
        ]
      },
      {
        "text": "Baba's Bhogshala in the Dham seats 150 devotees at a time to take prasad.",
        "src": [
          3
        ]
      },
      {
        "text": "Nearby Maa Annapurna Temple serves free meals (annadanam) every afternoon, per Incredible India; no time is given.",
        "src": [
          7
        ]
      }
    ],
    "medical": [],
    "cloakroom": [
      {
        "text": "Phones, all other gadgets and even pens are not allowed inside. Free lockers are at Mandir Chauk, YSK-1, YSK-2, YSK-3 and the Help Desk.",
        "src": [
          0
        ]
      },
      {
        "text": "A Sugam Darshan ticket includes a free locker and a box of prasad.",
        "src": [
          0,
          1
        ]
      },
      {
        "text": "PIB says the Dham's three Yatri Facilitation Centres let devotees rest and keep their luggage safe.",
        "src": [
          3
        ]
      }
    ],
    "footwear": [],
    "water": []
  },
  "sources": [
    {
      "label": "Shri Kashi Vishwanath Temple Trust, official FAQ (PDF)",
      "url": "https://www.shrikashivishwanath.org/pdffile/FAQ_SHRI_KASHI_VISHWANTH_TEMPLE_2_0_pdf.pdf",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Shri Kashi Vishwanath Temple Trust, Sugam Darshan booking page",
      "url": "https://shrikashivishwanath.org/frontend/home/poojadetail/U3ViQWhsYms2WUoydkx5VkhvazgxUT09",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Shri Kashi Vishwanath Temple Trust, Mangala Aarti booking page",
      "url": "https://shrikashivishwanath.org/frontend/home/poojadetail/c1M2MS9DUG1ydzZQVVFqT0w0SVNydz09",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "New India Samachar (PIB), 1-15 Jan 2022, page 10",
      "url": "https://newindiasamachar.pib.gov.in/WriteReadData/flipbook/2022/Jan/1st/English/files/basic-html/page10.html",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "PM India (Prime Minister's Office), note on Shri Kashi Vishwanath Dham inauguration, Dec 2021",
      "url": "https://www.pmindia.gov.in/en/news_updates/pm-to-visit-varanasi-and-inaugurate-shri-kashi-vishwanath-dham-on-13-december/",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Shri Kashi Vishwanath Temple Trust, guest house page",
      "url": "https://shrikashivishwanath.org/home/guesthouse",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Shri Kashi Vishwanath Temple Trust, home page",
      "url": "https://shrikashivishwanath.org/",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Incredible India (Ministry of Tourism), Maa Annapurna Temple page",
      "url": "https://www.incredibleindia.gov.in/en/uttar-pradesh/varanasi/maa-annapurna-temple",
      "kind": "government",
      "checkedOn": "2026-12-31"
    }
  ]
}
