import type { TempleGuide } from './types'

/**
 * Pilgrim guide for golden-temple, written in our own words.
 * Every item points (src) to the official temple, trust or government page it rests on,
 * listed in that section's sources. No press reports, blogs or estimates.
 */
export const goldenTempleGuide: TempleGuide = {
  "templeId": "golden-temple",
  "checkedOn": "2026-12-31",
  "sections": [
    {
      "id": "know",
      "points": [
        {
          "text": "On 31 Dec 2026 SGPC's sarai portal said online room booking is shut for a few days because of a payment gateway problem. The notice gives no date or reopening day. Helpline on that page: 0183-2550060.",
          "src": [
            0
          ]
        },
        {
          "text": "Rooms are booked only on sgpcsarai.com, which SGPC's own site links to. SGPC says it never asks for a 50% advance. Do not pay for a room through any phone number, QR code or other website.",
          "src": [
            1,
            0
          ]
        },
        {
          "text": "Darshan is free. There is no entry fee.",
          "src": [
            5
          ]
        },
        {
          "text": "Take off your shoes, wash your feet if needed and cover your head before you go in.",
          "src": [
            2,
            3
          ]
        },
        {
          "text": "In winter (18 Dec to 17 Feb) the Palki Sahib leaves Sri Harmandir Sahib at 9:45 PM for Sri Akal Takht Sahib, after the 9:30 PM closing Hukamnama. Come before 9:30 PM to see it.",
          "src": [
            4
          ]
        }
      ],
      "sources": [
        {
          "label": "SGPC sarai booking portal (linked from sgpc.net as Room Booking)",
          "url": "https://www.sgpcsarai.com",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "SGPC official site: sarai room booking information",
          "url": "https://sgpc.net/sarai-info/",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "SGPC: Sikh Rehat Maryada, Article V (Gurdwaras)",
          "url": "https://old.sgpc.net/rehat_maryada/section_three_chap_four.htm",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Punjab Tourism (Govt of Punjab): Sri Harmandir Sahib",
          "url": "https://punjabtourism.punjab.gov.in/sri-harmandir-sahib.php",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "SGPC official site: daily routine at Sri Harmandir Sahib (winter timetable)",
          "url": "https://old.sgpc.net/time_eng.asp",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Incredible India (Ministry of Tourism): top Amritsar experiences",
          "url": "https://www.incredibleindia.gov.in/en/punjab/amritsar/25-top-amritsar-experiences-you-must",
          "kind": "government",
          "checkedOn": "2026-12-31"
        }
      ]
    },
    {
      "id": "why",
      "paras": [
        {
          "text": "Sri Harmandir Sahib stands in the middle of the Amrit Sarovar in Amritsar. SGPC says Guru Arjan Sahib, the fifth Guru, conceived it as a central place of worship and designed it himself. Hazrat Mian Mir ji, a Muslim saint of Lahore, laid its foundation in December 1588 (1 Magh, 1645 Bikrami).",
          "src": [
            0,
            1
          ]
        },
        {
          "text": "Guru Arjan Sahib installed the newly compiled Guru Granth Sahib here in 1604 and named Baba Budha ji its first Granthi. The building has a door on each of its four sides. SGPC says this made it open to every person, whatever their caste, creed, sex or religion. Maharaja Ranjit Singh later had the upper part covered in gold.",
          "src": [
            2,
            3,
            0,
            4,
            5
          ]
        }
      ],
      "sources": [
        {
          "label": "SGPC official site: history of Sachkhand Sri Harmandir Sahib",
          "url": "https://sgpc.net/sri-harmandir-sahib-2/",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "SGPC official site (old): Sri Harmandir Sahib",
          "url": "https://old.sgpc.net/golden-temple/index.asp",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "SGPC official site: Sri Harmandir Sahib",
          "url": "https://sgpc.net/sri-harmandir-sahib/",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Amritsar district administration: Sachkhand Sri Harmandir Sahib",
          "url": "https://amritsar.nic.in/tourist-place/sri-harmandir-sahib/",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Incredible India (Ministry of Tourism): Sri Harmandir Sahib",
          "url": "https://www.incredibleindia.gov.in/en/punjab/amritsar/sri-harmandir-sahib-golden-temple",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Punjab Tourism (Govt of Punjab): Sri Harmandir Sahib",
          "url": "https://punjabtourism.punjab.gov.in/sri-harmandir-sahib.php",
          "kind": "government",
          "checkedOn": "2026-12-31"
        }
      ]
    },
    {
      "id": "inside",
      "paras": [
        {
          "text": "The shrine is 40.5 ft square and stands on a 67 ft square platform in the middle of the sarovar. A causeway 202 ft long and 21 ft wide leads to it from the Darshani Deori arch. Gurbani is recited without a break from the morning opening until the night closing.",
          "src": [
            0,
            1,
            2
          ]
        },
        {
          "text": "Sri Akal Takht Sahib faces the shrine; SGPC says Guru Hargobind Sahib built it in 1609. The Central Sikh Museum sits above the clock tower, and Guru Ka Langar is toward the eastern entrance.",
          "src": [
            3,
            4
          ]
        }
      ],
      "points": [
        {
          "text": "Har ki Paure: Guru Granth Sahib is read without a break on its first floor.",
          "src": [
            0
          ]
        },
        {
          "text": "Akhand Path readings go on at several places in the building.",
          "src": [
            2
          ]
        },
        {
          "text": "SGPC lists other places of reverence in the complex: Thara Sahib, Ber Baba Budha ji, Gurdwara Ilachi Ber, Ath Sath Tirath, Dukh Bhanjani Ber and Gurdwara Shaheed Bunga Baba Deep Singh.",
          "src": [
            3
          ]
        }
      ],
      "sources": [
        {
          "label": "SGPC official site: history of Sachkhand Sri Harmandir Sahib",
          "url": "https://sgpc.net/sri-harmandir-sahib-2/",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "SGPC official site (old): Sri Harmandir Sahib",
          "url": "https://old.sgpc.net/golden-temple/index.asp",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "SGPC official site: daily routine at Sri Harmandir Sahib (winter timetable)",
          "url": "https://old.sgpc.net/time_eng.asp",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "SGPC official site (old): around Sri Harmandir Sahib (Akal Takht, langar, niwas)",
          "url": "https://old.sgpc.net/golden-temple/around.asp",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Punjab Tourism (Govt of Punjab): Sri Harmandir Sahib",
          "url": "https://punjabtourism.punjab.gov.in/sri-harmandir-sahib.php",
          "kind": "government",
          "checkedOn": "2026-12-31"
        }
      ]
    },
    {
      "id": "day",
      "paras": [
        {
          "text": "This is SGPC's winter timetable (18 Dec to 17 Feb). SGPC says the times change in summer, but its English page does not list summer times.",
          "src": [
            0
          ]
        }
      ],
      "points": [
        {
          "text": "3:00 AM doors open and kirtan begins; 4:00 AM Asa Di Var kirtan (ends 7:00 AM).",
          "src": [
            0
          ]
        },
        {
          "text": "5:00 AM Palki Sahib brings Guru Granth Sahib from Sri Akal Takht Sahib.",
          "src": [
            0
          ]
        },
        {
          "text": "5:30 AM first Hukamnama; 6:00 AM first Ardas; 7:15 AM second Ardas and Hukamnama.",
          "src": [
            0
          ]
        },
        {
          "text": "After sunset: Sodar Rehras.",
          "src": [
            0
          ]
        },
        {
          "text": "9:30 PM closing Hukamnama; 9:45 PM Palki Sahib leaves; 10:00 PM it reaches Sri Akal Takht Sahib.",
          "src": [
            0
          ]
        },
        {
          "text": "After the Palki Sahib leaves, sewadars wash the floor with water mixed with milk while singing Gurbani. Mats are then laid and the Tin Pahre Di Chaunki kirtan begins.",
          "src": [
            0
          ]
        }
      ],
      "sources": [
        {
          "label": "SGPC official site: daily routine at Sri Harmandir Sahib (winter timetable)",
          "url": "https://old.sgpc.net/time_eng.asp",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        }
      ]
    },
    {
      "id": "darshan",
      "paras": [
        {
          "text": "Darshan is free and needs no ticket. You walk the causeway from the Darshani Deori into the sanctum and bow before Guru Granth Sahib. Before that, cover your head, leave your shoes and wash your feet.",
          "src": [
            0,
            1,
            2
          ]
        }
      ],
      "points": [
        {
          "text": "Incredible India says the queue to the sanctum is long and suggests late afternoon or early evening.",
          "src": [
            3
          ]
        },
        {
          "text": "Punjab Tourism says early mornings at weekends are less crowded.",
          "src": [
            4
          ]
        }
      ],
      "sources": [
        {
          "label": "Incredible India (Ministry of Tourism): top Amritsar experiences",
          "url": "https://www.incredibleindia.gov.in/en/punjab/amritsar/25-top-amritsar-experiences-you-must",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "SGPC: Sikh Rehat Maryada, Article V (Gurdwaras)",
          "url": "https://old.sgpc.net/rehat_maryada/section_three_chap_four.htm",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "SGPC official site: history of Sachkhand Sri Harmandir Sahib",
          "url": "https://sgpc.net/sri-harmandir-sahib-2/",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Incredible India (Ministry of Tourism): Sri Harmandir Sahib",
          "url": "https://www.incredibleindia.gov.in/en/punjab/amritsar/sri-harmandir-sahib-golden-temple",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Punjab Tourism (Govt of Punjab): Sri Harmandir Sahib",
          "url": "https://punjabtourism.punjab.gov.in/sri-harmandir-sahib.php",
          "kind": "government",
          "checkedOn": "2026-12-31"
        }
      ]
    },
    {
      "id": "rules",
      "points": [
        {
          "text": "Cover your head before you enter. A scarf is given if you have none.",
          "src": [
            0,
            1
          ]
        },
        {
          "text": "Take off your shoes at the entrance. Wash your feet if they are dirty.",
          "src": [
            1,
            2
          ]
        },
        {
          "text": "Do not carry tobacco or any other intoxicant on you (Sikh Rehat Maryada, Article V).",
          "src": [
            2
          ]
        },
        {
          "text": "No one is kept out for darshan because of country, religion or caste.",
          "src": [
            2
          ]
        },
        {
          "text": "SGPC asks every visitor to follow the shrine's maryada; sewadars remind pilgrims of it.",
          "src": [
            3
          ]
        }
      ],
      "sources": [
        {
          "label": "Punjab Tourism (Govt of Punjab): Sri Harmandir Sahib",
          "url": "https://punjabtourism.punjab.gov.in/sri-harmandir-sahib.php",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Incredible India (Ministry of Tourism): top Amritsar experiences",
          "url": "https://www.incredibleindia.gov.in/en/punjab/amritsar/25-top-amritsar-experiences-you-must",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "SGPC: Sikh Rehat Maryada, Article V (Gurdwaras)",
          "url": "https://old.sgpc.net/rehat_maryada/section_three_chap_four.htm",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "SGPC press note, 17 April: visitors asked to follow the maryada",
          "url": "https://sgpc.net/pressnoteeng170423/",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        }
      ]
    },
    {
      "id": "reach",
      "points": [
        {
          "text": "Airport: Sri Guru Ram Dass Jee International (ATQ), about 13 km from Sri Harmandir Sahib. Taxis, autos and pre-booked cars run to town.",
          "src": [
            0,
            1,
            2
          ]
        },
        {
          "text": "Railway: Amritsar railway station (ASR), about 2 km away. Direct trains run to Delhi, Jammu, Mumbai, Chandigarh and other cities.",
          "src": [
            0,
            2,
            1
          ]
        },
        {
          "text": "Bus: Amritsar bus stand, about 1.7 km away. Buses run to Chandigarh (235 km), Delhi (450 km), Jammu and hill towns.",
          "src": [
            0,
            1
          ]
        }
      ],
      "sources": [
        {
          "label": "Amritsar district administration: Sachkhand Sri Harmandir Sahib",
          "url": "https://amritsar.nic.in/tourist-place/sri-harmandir-sahib/",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Amritsar district administration: how to reach",
          "url": "https://amritsar.nic.in/how-to-reach/",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Incredible India (Ministry of Tourism): Sri Harmandir Sahib",
          "url": "https://www.incredibleindia.gov.in/en/punjab/amritsar/sri-harmandir-sahib-golden-temple",
          "kind": "government",
          "checkedOn": "2026-12-31"
        }
      ]
    },
    {
      "id": "stay",
      "paras": [
        {
          "text": "SGPC runs sarais (niwas) around the Gurdwara, including Saragarhi Niwas. Book rooms online only on sgpcsarai.com, with an account tied to a valid email and mobile number. Rooms go first come, first served, and reception counters work round the clock.",
          "src": [
            0,
            1,
            2
          ]
        },
        {
          "text": "Sri Guru Ram Das Niwas has no room charge; SGPC lists a refundable Rs 100 security. If an online payment fails, check whether money was taken before paying again. The portal says a receipt is emailed within two working days of the bank's confirmation.",
          "src": [
            0,
            2,
            1
          ]
        }
      ],
      "points": [
        {
          "text": "Guru Ka Langar is free to everyone, of any religion, caste or nationality, and is served 24 hours.",
          "src": [
            3,
            4
          ]
        },
        {
          "text": "The meal is vegetarian. People sit together in rows (pangat).",
          "src": [
            5,
            4
          ]
        },
        {
          "text": "Mata Ganga Ji Niwas has 300 lockers (Rs 20).",
          "src": [
            0,
            2
          ]
        }
      ],
      "sources": [
        {
          "label": "SGPC official site: sarai room booking information",
          "url": "https://sgpc.net/sarai-info/",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "SGPC sarai booking portal (linked from sgpc.net as Room Booking)",
          "url": "https://www.sgpcsarai.com",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "SGPC official site (old): sarai booking",
          "url": "https://old.sgpc.net/sarai-booking/index.asp",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "SGPC official site (old): around Sri Harmandir Sahib (Akal Takht, langar, niwas)",
          "url": "https://old.sgpc.net/golden-temple/around.asp",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Amritsar district administration: Sachkhand Sri Harmandir Sahib",
          "url": "https://amritsar.nic.in/tourist-place/sri-harmandir-sahib/",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Incredible India (Ministry of Tourism): Sri Harmandir Sahib",
          "url": "https://www.incredibleindia.gov.in/en/punjab/amritsar/sri-harmandir-sahib-golden-temple",
          "kind": "government",
          "checkedOn": "2026-12-31"
        }
      ]
    },
    {
      "id": "when",
      "points": [
        {
          "text": "Incredible India suggests planning your visit around Baisakhi and Diwali.",
          "src": [
            0
          ]
        },
        {
          "text": "Summer is very hot: Incredible India lists May and June highs near 44.5°C.",
          "src": [
            0
          ]
        },
        {
          "text": "Winter nights are cold: January lows near 0°C. Dress warm for early or late visits.",
          "src": [
            0
          ]
        },
        {
          "text": "At Diwali the shrine is lit with earthen lamps. It is also lit every night.",
          "src": [
            0
          ]
        }
      ],
      "sources": [
        {
          "label": "Incredible India (Ministry of Tourism): Sri Harmandir Sahib",
          "url": "https://www.incredibleindia.gov.in/en/punjab/amritsar/sri-harmandir-sahib-golden-temple",
          "kind": "government",
          "checkedOn": "2026-12-31"
        }
      ]
    },
    {
      "id": "access",
      "points": [
        {
          "text": "SGPC news posts say donors gave battery vehicles for devotees at Sri Harmandir Sahib: 3 from ONGC Foundation for elderly people, children and others in need, and 7 from Indian Oil.",
          "src": [
            0,
            1
          ]
        },
        {
          "text": "A tourist information centre is at the Interpretation Centre, Golden Temple.",
          "src": [
            2
          ]
        }
      ],
      "sources": [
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
          "label": "Amritsar district administration: how to reach",
          "url": "https://amritsar.nic.in/how-to-reach/",
          "kind": "government",
          "checkedOn": "2026-12-31"
        }
      ]
    },
    {
      "id": "nearby",
      "points": [
        {
          "text": "Sri Akal Takht Sahib: faces Sri Harmandir Sahib; one of the five Takhts, the seats of Sikh authority. Built by Guru Hargobind Sahib in 1609.",
          "src": [
            0,
            1
          ]
        },
        {
          "text": "Jallianwala Bagh: memorial to the Indians killed and wounded in the British firing of 13 April 1919; within walking distance.",
          "src": [
            2,
            3
          ]
        },
        {
          "text": "Durgiana Temple: a Hindu temple from the 1920s in the middle of a tank; about 700 m from the railway station.",
          "src": [
            4
          ]
        },
        {
          "text": "Gurdwara Baba Deep Singh Ji and Gurdwara Bibeksar Sahib: listed by Incredible India among Amritsar's sights.",
          "src": [
            3
          ]
        },
        {
          "text": "Baba Atal tower: south of the Gurdwara, with a garden.",
          "src": [
            5
          ]
        },
        {
          "text": "Partition Museum and Gobindgarh Fort: in Amritsar, listed by Incredible India.",
          "src": [
            1
          ]
        },
        {
          "text": "Attari–Wagah border: about 32 km from Amritsar city.",
          "src": [
            3
          ]
        }
      ],
      "sources": [
        {
          "label": "SGPC official site (old): around Sri Harmandir Sahib (Akal Takht, langar, niwas)",
          "url": "https://old.sgpc.net/golden-temple/around.asp",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Incredible India (Ministry of Tourism): Sri Harmandir Sahib",
          "url": "https://www.incredibleindia.gov.in/en/punjab/amritsar/sri-harmandir-sahib-golden-temple",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Amritsar district administration: Jallianwala Bagh",
          "url": "https://amritsar.nic.in/tourist-place/jallian-wala-bagh/",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Incredible India (Ministry of Tourism): top Amritsar experiences",
          "url": "https://www.incredibleindia.gov.in/en/punjab/amritsar/25-top-amritsar-experiences-you-must",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Amritsar district administration: Durgiana Temple",
          "url": "https://amritsar.nic.in/tourist-place/durgianatemple/",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Punjab Tourism (Govt of Punjab): Sri Harmandir Sahib",
          "url": "https://punjabtourism.punjab.gov.in/sri-harmandir-sahib.php",
          "kind": "government",
          "checkedOn": "2026-12-31"
        }
      ]
    },
    {
      "id": "tips",
      "points": [
        {
          "text": "Carry your own scarf or rumal; one is given if you forget.",
          "src": [
            0
          ]
        },
        {
          "text": "Hand in your shoes at the entrance, then wash your feet.",
          "src": [
            0,
            1
          ]
        },
        {
          "text": "For rooms use only sgpcsarai.com and SGPC's listed helpline numbers. Never pay by QR code or to a phone number.",
          "src": [
            2
          ]
        },
        {
          "text": "Want to see the Palki Sahib? In winter it leaves Sri Akal Takht Sahib at 5 AM and Sri Harmandir Sahib at 9:45 PM.",
          "src": [
            3
          ]
        }
      ],
      "sources": [
        {
          "label": "Incredible India (Ministry of Tourism): top Amritsar experiences",
          "url": "https://www.incredibleindia.gov.in/en/punjab/amritsar/25-top-amritsar-experiences-you-must",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "SGPC: Sikh Rehat Maryada, Article V (Gurdwaras)",
          "url": "https://old.sgpc.net/rehat_maryada/section_three_chap_four.htm",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "SGPC official site: sarai room booking information",
          "url": "https://sgpc.net/sarai-info/",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "SGPC official site: daily routine at Sri Harmandir Sahib (winter timetable)",
          "url": "https://old.sgpc.net/time_eng.asp",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        }
      ]
    },
    {
      "id": "faq",
      "faq": [
        {
          "q": "Is there an entry fee or paid darshan?",
          "a": "No. There is no entry fee and darshan needs no ticket.",
          "src": [
            0
          ]
        },
        {
          "q": "Do I need to cover my head?",
          "a": "Yes, before you enter the premises. A scarf is given if you have none.",
          "src": [
            1,
            0
          ]
        },
        {
          "q": "Is the langar free for non-Sikhs?",
          "a": "Yes. It is free to all, of any religion, caste or nationality, served 24 hours, and vegetarian.",
          "src": [
            2,
            3
          ]
        },
        {
          "q": "Where do I book a room?",
          "a": "Only on sgpcsarai.com. SGPC never asks for a 50% advance and says not to pay by QR code or to any phone number.",
          "src": [
            4,
            5
          ]
        },
        {
          "q": "When does the night ceremony happen?",
          "a": "In winter the Palki Sahib leaves at 9:45 PM and reaches Sri Akal Takht Sahib at 10 PM.",
          "src": [
            6
          ]
        },
        {
          "q": "Can people of other faiths go in?",
          "a": "Yes. No one is kept out for darshan because of country, religion or caste. Do not carry tobacco or intoxicants.",
          "src": [
            7
          ]
        }
      ],
      "sources": [
        {
          "label": "Incredible India (Ministry of Tourism): top Amritsar experiences",
          "url": "https://www.incredibleindia.gov.in/en/punjab/amritsar/25-top-amritsar-experiences-you-must",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Punjab Tourism (Govt of Punjab): Sri Harmandir Sahib",
          "url": "https://punjabtourism.punjab.gov.in/sri-harmandir-sahib.php",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "SGPC official site (old): around Sri Harmandir Sahib (Akal Takht, langar, niwas)",
          "url": "https://old.sgpc.net/golden-temple/around.asp",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Incredible India (Ministry of Tourism): Sri Harmandir Sahib",
          "url": "https://www.incredibleindia.gov.in/en/punjab/amritsar/sri-harmandir-sahib-golden-temple",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "SGPC official site: sarai room booking information",
          "url": "https://sgpc.net/sarai-info/",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "SGPC sarai booking portal (linked from sgpc.net as Room Booking)",
          "url": "https://www.sgpcsarai.com",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "SGPC official site: daily routine at Sri Harmandir Sahib (winter timetable)",
          "url": "https://old.sgpc.net/time_eng.asp",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "SGPC: Sikh Rehat Maryada, Article V (Gurdwaras)",
          "url": "https://old.sgpc.net/rehat_maryada/section_three_chap_four.htm",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        }
      ]
    }
  ]
}
