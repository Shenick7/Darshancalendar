import type { FamilySheet } from './types'

/**
 * Family visit sheet for kedarnath-badrinath, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const kedarnathBadrinathFamily: FamilySheet = {
  "templeId": "kedarnath-badrinath",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [
      {
        "text": "Both shrines: the AIIMS Rishikesh handbook lists the elderly among higher-risk groups and advises a check-up before the yatra; men over 35 and women over 45 should be screened.",
        "src": [
          5
        ]
      },
      {
        "text": "Both shrines: the state health department advises older pilgrims and those with heart disease, high BP, asthma or diabetes to travel with family or friends and carry their medicines.",
        "src": [
          6
        ]
      }
    ],
    "mobility": [
      {
        "text": "Kedarnath: the trek from Gaurikund is about 16 km, 6 to 8 hours on foot; ponies and palkis can be hired.",
        "src": [
          1
        ]
      },
      {
        "text": "Kedarnath: Rudraprayag district's undated rate list gives horse or mule Gaurikund to base camp Rs 2950, and doli/dandi Gaurikund to Kedarnath one way Rs 7000 up to 75 kg.",
        "src": [
          4
        ]
      },
      {
        "text": "Kedarnath: helicopters fly from Guptkashi, Sirsi and Phata; seats are sold only on IRCTC HeliYatra, after yatra registration.",
        "src": [
          1,
          3
        ]
      },
      {
        "text": "Badrinath: the road goes all the way to the Dham; charter helicopters fly from Dehradun.",
        "src": [
          2
        ]
      }
    ],
    "children": [
      {
        "text": "Kedarnath helicopter: children 2 and over pay full fare and get a seat; under 2 fly free on a lap. A sortie takes at most 2 infants.",
        "src": [
          3
        ]
      },
      {
        "text": "Kedarnath helicopter: carry the infant's birth certificate or Aadhaar given at booking; the infant's weight is added to the adult carrying it.",
        "src": [
          3
        ]
      },
      {
        "text": "Both shrines: the AIIMS handbook says children under 5 need extra care at altitude and infants under 6 weeks are at highest risk.",
        "src": [
          5
        ]
      }
    ],
    "food": [],
    "medical": [
      {
        "text": "Both shrines: the state health department says screening points, medical relief posts and health centres are on the route; register at eswasthyadham.uk.gov.in for health monitoring.",
        "src": [
          6
        ]
      },
      {
        "text": "Both shrines: if you feel unwell, go down, do not climb higher, and get treated at the nearest centre. Get help at once for chest pain, breathlessness or bluish lips.",
        "src": [
          6
        ]
      },
      {
        "text": "Both shrines: emergency 1070 (toll free) and State Emergency Operation Centre 0135-2710334; Tourist Care helpline 1364.",
        "src": [
          7,
          0
        ]
      }
    ],
    "cloakroom": [],
    "footwear": [],
    "water": []
  },
  "sources": [
    {
      "label": "Char Dham registration portal, Uttarakhand Tourism Development Board",
      "url": "https://registrationandtouristcare.uk.gov.in/",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Kedarnath Dham page, Uttarakhand registration portal",
      "url": "https://registrationandtouristcare.uk.gov.in/dham_detail.php?dham=Mw%3D%3D",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Badrinath Dham page, Uttarakhand registration portal",
      "url": "https://registrationandtouristcare.uk.gov.in/dham_detail.php?dham=NA==",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "General instructions, IRCTC HeliYatra (Govt of India enterprise)",
      "url": "https://heliyatra.irctc.co.in/general-instructions",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Kedarnath Yatra rate list, Rudraprayag district (rudraprayag.gov.in)",
      "url": "https://rudraprayag.gov.in/?p=27794",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Patient Education Handbook on Char Dham Yatra, AIIMS Rishikesh (on a gov.in host)",
      "url": "https://cdnbbsr.s3waas.gov.in/s3c154e8f56c74b3be3008da9bd19d08fc/uploads/2026/04/20260408428182775.pdf",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Health advisory for Char Dham Yatra, Dept of Medical Health and Family Welfare, Govt of Uttarakhand",
      "url": "https://health.uk.gov.in/files/Health_Advisory_HINDI__ENGLISH.pdf",
      "kind": "government",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "Home page, Shri Badarinath Kedarnath Temple Committee",
      "url": "https://badrinath-kedarnath.gov.in/",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    }
  ]
}
