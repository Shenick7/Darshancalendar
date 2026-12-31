import type { FamilySheet } from './types'

/**
 * Family visit sheet for tirumala, in our own words. Every line points (src) to an
 * official temple, trust or government page in sources. An empty topic means no
 * official page we read publishes it; the site then says so instead of guessing.
 */
export const tirumalaFamily: FamilySheet = {
  "templeId": "tirumala",
  "checkedOn": "2026-12-31",
  "topics": {
    "seniors": [
      {
        "text": "Senior citizens must have completed 65 years and bring Aadhaar; differently abled devotees need a State or Central Govt certificate. Only the spouse may come along.",
        "src": [
          0
        ]
      },
      {
        "text": "Book on ttdevasthanams.ap.gov.in: 1,000 a day, released three months ahead. Darshan at 3 PM via the line by the Tirumala Nambi temple, one free laddu each. TTD's page says Monday to Saturday.",
        "src": [
          0,
          1
        ]
      },
      {
        "text": "Some patients can use the same darshan, for example after a transplant, open-heart surgery, dialysis or cancer, with a certificate from their surgeon or specialist.",
        "src": [
          0
        ]
      },
      {
        "text": "For the 2026 Salakatla Brahmotsavam, TTD cancelled the special darshans for seniors, the differently abled and parents with infants (notice of 4 Aug 2026). Check for such notices before festivals.",
        "src": [
          2
        ]
      }
    ],
    "mobility": [
      {
        "text": "TTD's 12 free Dharma Radham buses run past cottages, choultries and temples in Tirumala, about every 3 minutes in set time slots.",
        "src": [
          5
        ]
      },
      {
        "text": "A TTD notice of 17 May 2018 said 2 battery cars and a van took aged and differently abled pilgrims to their waiting halls, where Srivari sevakulu help those who cannot walk.",
        "src": [
          4
        ]
      },
      {
        "text": "Walking up is long: about 11 km by the Alipiri footpath and about 6 km by Srivari Mettu. TTD carries walkers' luggage up to Tirumala free of charge.",
        "src": [
          16,
          6
        ]
      }
    ],
    "children": [
      {
        "text": "TTD runs a special darshan for parents with infants, entered at Supadham (TTD notices of 28 Jul 2024 and 4 Aug 2026).",
        "src": [
          15,
          2
        ]
      },
      {
        "text": "A TTD notice of 17 May 2018 said this was for infants below one year, 9 AM to 7 PM daily. Confirm the current age limit and papers on TTD's 24x7 call centre, 155257.",
        "src": [
          4,
          10
        ]
      }
    ],
    "food": [
      {
        "text": "Free annaprasadam at the Matrusri Tarigonda Vengamamba Annaprasada Complex: tiffin 9:00 to 10:30 AM, lunch 10:30 AM to 4:00 PM, dinner 5:00 to 10:30 PM.",
        "src": [
          8,
          9
        ]
      },
      {
        "text": "TTD's menu: upma or pongal with chutney for tiffin; rice, sambar, rasam, curry, chakkara pongal and buttermilk for lunch and dinner.",
        "src": [
          8
        ]
      },
      {
        "text": "People waiting in the Vaikuntam Queue Complex compartments get food, plus milk and coffee or tea about every three hours.",
        "src": [
          7,
          8
        ]
      },
      {
        "text": "Other TTD food points in Tirumala include PAC-1, PAC-2, PAC-5, Rambagicha bus stand, the Central Reception Office and Galigopuram on the footpath.",
        "src": [
          8,
          12
        ]
      }
    ],
    "medical": [
      {
        "text": "Free medical aid at TTD's Aswini Hospital near Seshadri Nagar, Tirumala. TTD also runs a dispensary at the Vaikuntam Queue Complex.",
        "src": [
          10
        ]
      },
      {
        "text": "TTD says 24-hour medical help is given along the Alipiri footpath. A first aid centre opened at the Seventh Mile on 28 Dec 2025; Srivari Mettu has one too.",
        "src": [
          10,
          11
        ]
      },
      {
        "text": "The free PAC halls also have first aid (TTD, 8 May 2026).",
        "src": [
          12
        ]
      }
    ],
    "cloakroom": [
      {
        "text": "Leave phones and bags at TTD's free deposit counters in the queue complexes, near Kalyanakatta and at the Alipiri and Srivari Mettu footpaths. Keep the receipt to collect them.",
        "src": [
          3
        ]
      },
      {
        "text": "There is a separate deposit counter for senior citizens and the differently abled near Kalyanakatta (TTD, 16 Jun 2026).",
        "src": [
          3
        ]
      },
      {
        "text": "The PAC halls have 9,336 free lockers. Register your Aadhaar and phone number to use one.",
        "src": [
          12
        ]
      }
    ],
    "footwear": [
      {
        "text": "TTD's footwear counters use a QR slip: hand in your footwear, get a slip with rack and box number, and scan it on return to find them (TTD, 13 Jan 2026).",
        "src": [
          14
        ]
      },
      {
        "text": "As of 18 Feb 2026 the centres are at ATGH, Krishna Teja Circle, the Annaprasadam Complex, PAC-5, Ram Bageecha Rest House and Vaikuntam Queue Complex. The notices give no fee.",
        "src": [
          13
        ]
      }
    ],
    "water": [
      {
        "text": "TTD provides filtered drinking water and toilets for people waiting in the Vaikuntam Queue Complex.",
        "src": [
          7
        ]
      }
    ]
  },
  "sources": [
    {
      "label": "Special darshan for differently abled, senior citizens and medical cases, TTD",
      "url": "https://www.tirumala.org/SpecialDarshanForPhysicallyDisabledAndAged.aspx",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "TTD press release: no change in senior citizen and PHC darshan, 5 Oct 2025",
      "url": "https://news.tirumala.org/no-change-in-senior-citizen-phc-darshan-ttd-_-%E0%B0%B5%E0%B0%AF%E0%B1%8B%E0%B0%B5%E0%B1%83%E0%B0%A6%E0%B1%8D%E0%B0%A7%E0%B1%81%E0%B0%B2-%E0%B0%A6%E0%B0%B0%E0%B1%8D%E0%B0%B6%E0%B0%A8%E0%B0%82/",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "TTD press release: sevas and special darshans cancelled during Brahmotsavam, 4 Aug 2026",
      "url": "https://news.tirumala.org/ttd-cancels-arjitha-sevas-and-other-special-darshans-during-brahmotsavams-_-%E0%B0%B6%E0%B1%8D%E0%B0%B0%E0%B1%80%E0%B0%B5%E0%B0%BE%E0%B0%B0%E0%B0%BF-%E0%B0%AC%E0%B1%8D%E0%B0%B0%E0%B0%B9%E0%B1%8D/",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "TTD press release: free luggage and phone deposit counters, 16 Jun 2026",
      "url": "https://news.tirumala.org/ttd-sets-new-record-in-luggage-deposit-and-delivery-services-in-april-may-2026-_-%E0%B0%8F%E0%B0%AA%E0%B1%8D%E0%B0%B0%E0%B0%BF%E0%B0%B2%E0%B1%8D-%E0%B0%AE%E0%B1%87-%E0%B0%A8%E0%B1%86%E0%B0%B2/",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "TTD press release: darshan for aged, PHC and parents with infants, 17 May 2018",
      "url": "https://news.tirumala.org/ttds-darshan-for-aged-and-phc-gets-pat/",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "TTD official site: transport facilities in Tirumala",
      "url": "https://tirumala.org/TransportFacilities.aspx",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "TTD official site: Tirupati to Tirumala on foot",
      "url": "https://www.tirumala.org/TirumalatoTirupathiOnFoot.aspx",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "TTD official site: Sarva Darshan",
      "url": "https://tirumala.org/Sarvadarshanam.aspx",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "TTD official site: Sri Venkateswara Annaprasadam Trust",
      "url": "https://www.tirumala.org/SRIVENKATESWARAANNAPRASADAMTRUST.aspx",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "TTD press release: annaprasadam servings, 7 Oct 2026",
      "url": "https://news.tirumala.org/tirumala-annaprasadam-90-million-servings-in-09-months-_-%E0%B0%85%E0%B0%A8%E0%B1%8D%E0%B0%A8%E0%B0%AA%E0%B1%82%E0%B0%B0%E0%B1%8D%E0%B0%A3-%E0%B0%A8%E0%B0%BF%E0%B0%B2%E0%B0%AF%E0%B0%82-%E0%B0%B6/",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "TTD official site: medical facilities",
      "url": "https://www.tirumala.org/MedicalFacilities.aspx",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "TTD press release: first aid centre at Seventh Mile on Alipiri footpath, 28 Dec 2025",
      "url": "https://news.tirumala.org/%E0%B0%A8%E0%B0%A1%E0%B0%95%E0%B0%A6%E0%B0%BE%E0%B0%B0%E0%B0%BF-%E0%B0%AD%E0%B0%95%E0%B1%8D%E0%B0%A4%E0%B1%81%E0%B0%B2-%E0%B0%95%E0%B1%8B%E0%B0%B8%E0%B0%82/",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "TTD press release: Tirumala rooms and free lockers, 8 May 2026",
      "url": "https://news.tirumala.org/%E0%B0%A4%E0%B0%BF%E0%B0%B0%E0%B1%81%E0%B0%AE%E0%B0%B2%E0%B0%B2%E0%B1%8B-%E0%B0%AD%E0%B0%95%E0%B1%8D%E0%B0%A4%E0%B1%81%E0%B0%B2%E0%B0%95%E0%B1%81-%E0%B0%B5%E0%B0%BF%E0%B0%B8%E0%B1%8D%E0%B0%A4%E0%B1%83/",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "TTD press release: smart footwear tracking system, 18 Feb 2026",
      "url": "https://news.tirumala.org/smart-footwear-tracking-system-in-tirumala-receives-overwhelming-response-_-%E0%B0%A4%E0%B0%BF%E0%B0%B0%E0%B1%81%E0%B0%AE%E0%B0%B2%E0%B0%B2%E0%B1%8B-%E0%B0%AA%E0%B0%BE%E0%B0%A6-%E0%B0%B0%E0%B0%95/",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "TTD press release: QR code footwear management system launched, 13 Jan 2026",
      "url": "https://news.tirumala.org/%E0%B0%A4%E0%B0%BF%E0%B0%B0%E0%B1%81%E0%B0%AE%E0%B0%B2%E0%B0%B2%E0%B1%8B%E0%B0%B2%E0%B0%97%E0%B1%87%E0%B0%9C%E0%B1%80-%E0%B0%95%E0%B1%8C%E0%B0%82%E0%B0%9F%E0%B0%B0%E0%B1%8D-%E0%B0%A4%E0%B0%B0%E0%B0%B9/",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "TTD press release: Additional EO inspects Supadham entry, 28 Jul 2024",
      "url": "https://news.tirumala.org/additional-eo-inspects-supadham-entry-_-%E0%B0%A4%E0%B0%BF%E0%B0%B0%E0%B1%81%E0%B0%AE%E0%B0%B2%E0%B0%B2%E0%B1%8B-%E0%B0%85%E0%B0%A6%E0%B0%A8%E0%B0%AA%E0%B1%81-%E0%B0%88%E0%B0%B5%E0%B1%8B/",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    },
    {
      "label": "TTD official site: how to reach Tirupati and Tirumala",
      "url": "https://www.tirumala.org/Howtoreach_TirupatiandTirumala.aspx",
      "kind": "temple",
      "checkedOn": "2026-12-31"
    }
  ]
}
