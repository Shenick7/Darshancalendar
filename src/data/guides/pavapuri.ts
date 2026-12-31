import type { TempleGuide } from './types'

/**
 * Pilgrim guide for pavapuri, written in our own words.
 * Every item points (src) to the official trust or government page it rests on, listed in that
 * section's sources. A 'listed' source is the tirth's own-looking site that we could not confirm.
 */
export const pavapuriGuide: TempleGuide = {
  "templeId": "pavapuri",
  "checkedOn": "2026-12-31",
  "sections": [
    {
      "id": "day",
      "points": [
        {
          "text": "Bihar Tourism lists the Jal Mandir as open 6 AM to 6 PM.",
          "src": [
            0,
            1
          ]
        }
      ],
      "sources": [
        {
          "label": "Bihar Tourism, Jain Circuit",
          "url": "https://tourism.bihar.gov.in/en/circuits/jain-circuit",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Bihar Tourism, Ready Reckoner (PDF), Nalanda section",
          "url": "https://tourism.bihar.gov.in/content/dam/bihar-tourism/catalogue/ready-reckoner-2.pdf",
          "kind": "government",
          "checkedOn": "2026-12-31"
        }
      ]
    },
    {
      "id": "darshan",
      "points": [
        {
          "text": "Bihar Tourism lists entry to the Jal Mandir as free.",
          "src": [
            0
          ]
        }
      ],
      "sources": [
        {
          "label": "Bihar Tourism, Jain Circuit",
          "url": "https://tourism.bihar.gov.in/en/circuits/jain-circuit",
          "kind": "government",
          "checkedOn": "2026-12-31"
        }
      ]
    },
    {
      "id": "reach",
      "paras": [],
      "points": [
        {
          "text": "Bihar Tourism's ready reckoner lists Pawapuri station at 10 km, Patna airport at 88 km and Bihar Sharif bus stand at 13 km.",
          "src": [
            0
          ]
        },
        {
          "text": "Bihar Tourism says autos and taxis run to the Jal Mandir from Nalanda and Rajgir.",
          "src": [
            1,
            2
          ]
        },
        {
          "text": "The state tourism corporation puts Pawapuri about 38 km from Rajgir, with taxis and buses from Patna, Rajgir and Gaya.",
          "src": [
            3,
            4
          ]
        }
      ],
      "faq": [],
      "sources": [
        {
          "label": "Bihar Tourism, Ready Reckoner (PDF), Nalanda section",
          "url": "https://tourism.bihar.gov.in/content/dam/bihar-tourism/catalogue/ready-reckoner-2.pdf",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Bihar Tourism, Jal Mandir Pawapuri (English)",
          "url": "https://tourism.bihar.gov.in/en/destinations/nalanda/jal-mandir-pawapuri",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Bihar Tourism, Jain Circuit",
          "url": "https://tourism.bihar.gov.in/en/circuits/jain-circuit",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Bihar State Tourism Development Corporation, Pawapuri",
          "url": "https://bstdc.bihar.gov.in/pawapuri.htm",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Government of Bihar, IPRD Jain Circuit page",
          "url": "https://betastate.bihar.gov.in/iprdwebsite/jaincircuit.aspx",
          "kind": "government",
          "checkedOn": "2026-12-31"
        }
      ]
    },
    {
      "id": "stay",
      "paras": [],
      "points": [
        {
          "text": "Bihar Tourism lists a few hotels in Rajgir as nearby stays.",
          "src": [
            0
          ]
        }
      ],
      "sources": [
        {
          "label": "Bihar Tourism, Jal Mandir Pawapuri (English)",
          "url": "https://tourism.bihar.gov.in/en/destinations/nalanda/jal-mandir-pawapuri",
          "kind": "government",
          "checkedOn": "2026-12-31"
        }
      ]
    },
    {
      "id": "when",
      "points": [
        {
          "text": "Bihar Tourism's destination page gives September to April as the best time.",
          "src": [
            0
          ]
        },
        {
          "text": "Bihar Tourism says a large fair is held here every year on Kartik Purnima.",
          "src": [
            1
          ]
        }
      ],
      "sources": [
        {
          "label": "Bihar Tourism, Jal Mandir Pawapuri (English)",
          "url": "https://tourism.bihar.gov.in/en/destinations/nalanda/jal-mandir-pawapuri",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Bihar Tourism, Jal Mandir Pawapuri (Hindi)",
          "url": "https://tourism.bihar.gov.in/hi/destinations/nalanda/jal-mandir-pawapuri",
          "kind": "government",
          "checkedOn": "2026-12-31"
        }
      ]
    },
    {
      "id": "nearby",
      "points": [
        {
          "text": "Samwasaran, Nalanda district: Bihar Tourism lists it as open 6 AM to 6 PM, free.",
          "src": [
            0
          ]
        }
      ],
      "sources": [
        {
          "label": "Bihar Tourism, Jain Circuit",
          "url": "https://tourism.bihar.gov.in/en/circuits/jain-circuit",
          "kind": "government",
          "checkedOn": "2026-12-31"
        }
      ]
    },
    {
      "id": "faq",
      "faq": [
        {
          "q": "Is darshan free?",
          "a": "Bihar Tourism lists entry to the Jal Mandir as free. No official page we read lists puja charges.",
          "src": [
            0
          ]
        }
      ],
      "sources": [
        {
          "label": "Bihar Tourism, Jain Circuit",
          "url": "https://tourism.bihar.gov.in/en/circuits/jain-circuit",
          "kind": "government",
          "checkedOn": "2026-12-31"
        }
      ]
    }
  ]
}
