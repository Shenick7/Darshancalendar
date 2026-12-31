import type { TempleGuide } from './types'

/**
 * Pilgrim guide for kashi, written in our own words.
 * Every item points (src) to the official temple, trust or government page it rests on,
 * listed in that section's sources. No press reports, blogs or estimates.
 */
export const kashiGuide: TempleGuide = {
  "templeId": "kashi",
  "checkedOn": "2026-12-31",
  "sections": [
    {
      "id": "know",
      "points": [
        {
          "text": "Mangala Aarti has two entry points. General ticket holders go in at Gate 1 (Dhundi Raj Ganesh) and sit in the South LED area; Tatkal holders use Gate 4B and the North LED area.",
          "src": [
            0
          ]
        },
        {
          "text": "Mangala Aarti General booking opens daily at 11:00 AM for the next 30 days. Tatkal opens at 11:00 AM for the next day only.",
          "src": [
            0
          ]
        },
        {
          "text": "Same-day Sugam Darshan is booked only at the helpdesk counter; there is no booking by phone. It is not given during aartis or on special days.",
          "src": [
            1
          ]
        },
        {
          "text": "Carry a printed copy of every aarti and Sugam ticket. Dates cannot be rescheduled, and the Trust's FAQ says aarti fees count as donations and are not refunded.",
          "src": [
            0,
            1,
            2
          ]
        },
        {
          "text": "Phones, all gadgets and even pens are not allowed inside. Free lockers are at Mandir Chauk, YSK-1, YSK-2, YSK-3 and the Help Desk.",
          "src": [
            2
          ]
        }
      ],
      "sources": [
        {
          "label": "Shri Kashi Vishwanath Temple Trust, Mangala Aarti booking page",
          "url": "https://shrikashivishwanath.org/frontend/home/poojadetail/c1M2MS9DUG1ydzZQVVFqT0w0SVNydz09",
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
          "label": "Shri Kashi Vishwanath Temple Trust, official FAQ (PDF)",
          "url": "https://www.shrikashivishwanath.org/pdffile/FAQ_SHRI_KASHI_VISHWANTH_TEMPLE_2_0_pdf.pdf",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        }
      ]
    },
    {
      "id": "why",
      "paras": [
        {
          "text": "The Trust's history page names the deity Vishweshwara or Vishwanath, a Jyotirlinga of Shiva. Incredible India counts it among the twelve Jyotirlingas. Tradition holds that darshan here frees the devotee from the bonds of maya, and that one visit brings the merit of visiting the other Jyotirlingas.",
          "src": [
            0,
            1
          ]
        },
        {
          "text": "The Trust says Maharani Ahilya Bai Holkar of Indore built the present temple in 1780. In 1839, gold given by Maharaja Ranjit Singh covered two of its domes; the third is still uncovered. The Uttar Pradesh government took over the temple on 28 January 1983, and a Trust now manages it.",
          "src": [
            0
          ]
        }
      ],
      "sources": [
        {
          "label": "Shri Kashi Vishwanath Temple Trust, mythology and history page",
          "url": "https://shrikashivishwanath.org/mythology",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Incredible India (Ministry of Tourism), Kashi Vishwanath Temple page",
          "url": "https://www.incredibleindia.gov.in/en/uttar-pradesh/varanasi/kashi-vishwanath-temple",
          "kind": "government",
          "checkedOn": "2026-12-31"
        }
      ]
    },
    {
      "id": "inside",
      "paras": [
        {
          "text": "The Jyotirlinga sits in the sanctum on a silver altar. Shrines to Dandapani, Kaal Bhairav, Vishnu and other deities stand around the main shrine. The golden spire carries a flag and a trident and rises almost 15.5 metres.",
          "src": [
            0
          ]
        },
        {
          "text": "Phase 1 of the Shri Kashi Vishwanath Dham opened in December 2021. It grew the temple premises from about 3,000 sq ft to about 5 lakh sq ft and gives a direct path to the Ganga. More than 40 old temples found during the work were restored without changing their original structure.",
          "src": [
            1,
            2
          ]
        }
      ],
      "points": [
        {
          "text": "Look for the Benaras Gallery mural honouring Maharani Ahilyabai Holkar and the stone sculpture of Bharat Mata holding the national flag.",
          "src": [
            0
          ]
        },
        {
          "text": "Baba's Bhogshala seats 150 devotees at a time to take prasad.",
          "src": [
            2
          ]
        },
        {
          "text": "The Trust says the Sapta Rishi Aarti goes back more than 750 years. Seven priests, each of a different gotra, perform it together every evening at 7 PM.",
          "src": [
            3
          ]
        }
      ],
      "sources": [
        {
          "label": "Incredible India (Ministry of Tourism), Kashi Vishwanath Temple page",
          "url": "https://www.incredibleindia.gov.in/en/uttar-pradesh/varanasi/kashi-vishwanath-temple",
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
          "label": "New India Samachar (PIB), 1-15 Jan 2022, page 10",
          "url": "https://newindiasamachar.pib.gov.in/WriteReadData/flipbook/2022/Jan/1st/English/files/basic-html/page10.html",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Shri Kashi Vishwanath Temple Trust, Sapta Rishi Aarti page",
          "url": "https://shrikashivishwanath.org/frontend/home/poojadetail/cmFhbWdZK2YxSGVycFlmU3hjUHpMQT09",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        }
      ]
    },
    {
      "id": "day",
      "paras": [
        {
          "text": "The Trust's FAQ gives temple hours as 3:00 AM to 11:00 PM. Darshan runs 4:00-11:00 AM, 12:20-7:00 PM and 8:30-9:00 PM, between the aartis.",
          "src": [
            0
          ]
        }
      ],
      "points": [
        {
          "text": "Mangala Aarti: 3:00-4:00 AM (report by 2:30 AM)",
          "src": [
            0,
            1,
            2
          ]
        },
        {
          "text": "Bhog Aarti: 11:15 AM-12:20 PM (enter by 10:45 AM)",
          "src": [
            0,
            1,
            3
          ]
        },
        {
          "text": "Sapta Rishi (Sandhya) Aarti: 7:00-8:15 PM",
          "src": [
            0,
            1
          ]
        },
        {
          "text": "Shringar Aarti: 9:00-10:15 PM (enter by 8:30 PM)",
          "src": [
            0,
            1,
            4
          ]
        },
        {
          "text": "Shayan Aarti: 10:30-11:00 PM",
          "src": [
            1
          ]
        },
        {
          "text": "Rudrabhishek can be done between 4:00 AM and 6:00 PM.",
          "src": [
            0
          ]
        }
      ],
      "sources": [
        {
          "label": "Shri Kashi Vishwanath Temple Trust, official FAQ (PDF)",
          "url": "https://www.shrikashivishwanath.org/pdffile/FAQ_SHRI_KASHI_VISHWANTH_TEMPLE_2_0_pdf.pdf",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Shri Kashi Vishwanath Temple Trust, aarti timings page",
          "url": "https://shrikashivishwanath.org/general/aarti",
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
          "label": "Shri Kashi Vishwanath Temple Trust, Mid Day Bhog Aarti booking page",
          "url": "https://shrikashivishwanath.org/frontend/home/poojadetail/MkRmVGNwa3V4dUFlemlGMFM1WFV5QT09",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Shri Kashi Vishwanath Temple Trust, Shringar/Bhog Aarti booking page",
          "url": "https://shrikashivishwanath.org/frontend/home/poojadetail/eVRmNDFsUEk2QUFQNnQ0cVlWWHQ5QT09",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        }
      ]
    },
    {
      "id": "darshan",
      "paras": [
        {
          "text": "Entry and general darshan are free. Sugam Darshan costs Rs 300 a person: a Shastri takes you to darshan without the queue, and the fee covers a box of prasad and a free locker. Shastris are allotted at the temple helpdesk near Shapuri Mall.",
          "src": [
            0,
            1
          ]
        },
        {
          "text": "Aarti tickets are booked on the official website, the official app or the Help Desk. Mangala Aarti costs Rs 500; Mid Day Bhog Aarti and Shringar Aarti cost Rs 300 each. Children under 12 need no ticket.",
          "src": [
            0,
            2,
            3,
            4
          ]
        }
      ],
      "points": [
        {
          "text": "A Sugam Darshan ticket does not cover Sparsh (touch) Darshan.",
          "src": [
            1
          ]
        }
      ],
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
          "label": "Shri Kashi Vishwanath Temple Trust, Mid Day Bhog Aarti booking page",
          "url": "https://shrikashivishwanath.org/frontend/home/poojadetail/MkRmVGNwa3V4dUFlemlGMFM1WFV5QT09",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Shri Kashi Vishwanath Temple Trust, Shringar/Bhog Aarti booking page",
          "url": "https://shrikashivishwanath.org/frontend/home/poojadetail/eVRmNDFsUEk2QUFQNnQ0cVlWWHQ5QT09",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        }
      ]
    },
    {
      "id": "rules",
      "points": [
        {
          "text": "No dress code, per the Trust's FAQ; decent clothes are advised.",
          "src": [
            0
          ]
        },
        {
          "text": "Mobile phones, all other gadgets and pens are not allowed inside the temple premises.",
          "src": [
            0
          ]
        },
        {
          "text": "Use the free lockers at Mandir Chauk, YSK-1, YSK-2, YSK-3 or the Help Desk near Gate 4.",
          "src": [
            0
          ]
        },
        {
          "text": "Mangala Aarti ticket holders must carry an identity card with the printed ticket.",
          "src": [
            1
          ]
        }
      ],
      "sources": [
        {
          "label": "Shri Kashi Vishwanath Temple Trust, official FAQ (PDF)",
          "url": "https://www.shrikashivishwanath.org/pdffile/FAQ_SHRI_KASHI_VISHWANTH_TEMPLE_2_0_pdf.pdf",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Shri Kashi Vishwanath Temple Trust, Mangala Aarti booking page",
          "url": "https://shrikashivishwanath.org/frontend/home/poojadetail/c1M2MS9DUG1ydzZQVVFqT0w0SVNydz09",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        }
      ]
    },
    {
      "id": "reach",
      "paras": [
        {
          "text": "The Trust names Varanasi Junction as the railway station, Chaudhary Charan Singh Bus Stand for buses and Lal Bahadur Shastri International Airport. Incredible India puts the airport almost 26 km north-west of the city centre and also lists Banaras and Kashi stations.",
          "src": [
            0,
            1
          ]
        },
        {
          "text": "Buses, taxis and auto-rickshaws are easy to find in the city.",
          "src": [
            1
          ]
        }
      ],
      "points": [
        {
          "text": "From the Ganga side, enter through Gate 1, open 6:00 AM to 9:00 PM.",
          "src": [
            0
          ]
        },
        {
          "text": "Devotees can walk into the Dham straight after a dip at Jalasen, Manikarnika or Lalita Ghat.",
          "src": [
            2
          ]
        }
      ],
      "sources": [
        {
          "label": "Shri Kashi Vishwanath Temple Trust, official FAQ (PDF)",
          "url": "https://www.shrikashivishwanath.org/pdffile/FAQ_SHRI_KASHI_VISHWANTH_TEMPLE_2_0_pdf.pdf",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Incredible India (Ministry of Tourism), Varanasi brochure, May 2026",
          "url": "https://www.incredibleindia.gov.in/content/dam/incredible-india/images/uttar-pradesh/varanasi/city/Varanasi_Brochure_May_2026.pdf",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "New India Samachar (PIB), 1-15 Jan 2022, page 10",
          "url": "https://newindiasamachar.pib.gov.in/WriteReadData/flipbook/2022/Jan/1st/English/files/basic-html/page10.html",
          "kind": "government",
          "checkedOn": "2026-12-31"
        }
      ]
    },
    {
      "id": "stay",
      "points": [
        {
          "text": "The Trust lists two guest houses: Gangadarshanam near Dashashwamedh Ghat and Southern Grand Kashi inside the corridor. Both can be booked online from the Trust's site.",
          "src": [
            0,
            1
          ]
        },
        {
          "text": "The ground-floor Prasadam Restaurant at the Ganga Darshan guest house serves snacks, tea, coffee and a veg thali with no onion and no garlic.",
          "src": [
            1,
            2
          ]
        },
        {
          "text": "Baba's Bhogshala in the Dham seats 150 devotees at a time for prasad.",
          "src": [
            3
          ]
        },
        {
          "text": "The Dham has three Yatri Facilitation Centres where devotees can rest and keep luggage safe.",
          "src": [
            3
          ]
        },
        {
          "text": "The nearby Maa Annapurna Temple serves free meals every afternoon, per Incredible India.",
          "src": [
            4
          ]
        },
        {
          "text": "A Rs 11,000 donation sponsors the Trust's Annakshetra in the donor's name, per its FAQ.",
          "src": [
            0
          ]
        }
      ],
      "sources": [
        {
          "label": "Shri Kashi Vishwanath Temple Trust, official FAQ (PDF)",
          "url": "https://www.shrikashivishwanath.org/pdffile/FAQ_SHRI_KASHI_VISHWANTH_TEMPLE_2_0_pdf.pdf",
          "kind": "temple",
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
          "label": "New India Samachar (PIB), 1-15 Jan 2022, page 10",
          "url": "https://newindiasamachar.pib.gov.in/WriteReadData/flipbook/2022/Jan/1st/English/files/basic-html/page10.html",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Incredible India (Ministry of Tourism), Maa Annapurna Temple page",
          "url": "https://www.incredibleindia.gov.in/en/uttar-pradesh/varanasi/maa-annapurna-temple",
          "kind": "government",
          "checkedOn": "2026-12-31"
        }
      ]
    },
    {
      "id": "when",
      "points": [
        {
          "text": "October to March is the most pleasant season. Summers can reach 43°C and winters dip to nearly 5°C.",
          "src": [
            0
          ]
        },
        {
          "text": "The Trust lists Mahashivratri, monthly Shivratri, Rangbhari Ekadashi, Diwali and Kartik month as the major festivals.",
          "src": [
            1
          ]
        }
      ],
      "sources": [
        {
          "label": "Incredible India (Ministry of Tourism), Varanasi brochure, May 2026",
          "url": "https://www.incredibleindia.gov.in/content/dam/incredible-india/images/uttar-pradesh/varanasi/city/Varanasi_Brochure_May_2026.pdf",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Shri Kashi Vishwanath Temple Trust, official FAQ (PDF)",
          "url": "https://www.shrikashivishwanath.org/pdffile/FAQ_SHRI_KASHI_VISHWANTH_TEMPLE_2_0_pdf.pdf",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        }
      ]
    },
    {
      "id": "access",
      "points": [
        {
          "text": "Sugam Darshan is meant for divyang devotees and those short of time: a Shastri takes you past the queue.",
          "src": [
            0
          ]
        },
        {
          "text": "The Dham was built with ramps and escalators for elderly and divyang visitors.",
          "src": [
            1,
            2
          ]
        },
        {
          "text": "Children under 12 need no aarti or Sugam ticket.",
          "src": [
            0,
            3
          ]
        }
      ],
      "sources": [
        {
          "label": "Shri Kashi Vishwanath Temple Trust, Sugam Darshan booking page",
          "url": "https://shrikashivishwanath.org/frontend/home/poojadetail/U3ViQWhsYms2WUoydkx5VkhvazgxUT09",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "PM India (Prime Minister's Office), note on Shri Kashi Vishwanath Dham inauguration, Dec 2021",
          "url": "https://www.pmindia.gov.in/en/news_updates/pm-to-visit-varanasi-and-inaugurate-shri-kashi-vishwanath-dham-on-13-december/",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "New India Samachar (PIB), 1-15 Jan 2022, page 10",
          "url": "https://newindiasamachar.pib.gov.in/WriteReadData/flipbook/2022/Jan/1st/English/files/basic-html/page10.html",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Shri Kashi Vishwanath Temple Trust, Mangala Aarti booking page",
          "url": "https://shrikashivishwanath.org/frontend/home/poojadetail/c1M2MS9DUG1ydzZQVVFqT0w0SVNydz09",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        }
      ]
    },
    {
      "id": "nearby",
      "points": [
        {
          "text": "Maa Annapurna Temple: a short walk away; dedicated to Goddess Annapurna, giver of food, with free meals every afternoon.",
          "src": [
            0,
            1
          ]
        },
        {
          "text": "Kaal Bhairav Temple: tradition holds he is the Kotwal, guardian of Kashi.",
          "src": [
            1,
            2
          ]
        },
        {
          "text": "Sankat Mochan Temple: tradition links it to a vision of Hanuman seen by Tulsidas; the Hanuman Chalisa is sung every evening.",
          "src": [
            1
          ]
        },
        {
          "text": "Dashashwamedh Ghat: the evening Ganga Aarti.",
          "src": [
            1,
            2
          ]
        },
        {
          "text": "Sarnath: the Dhamek Stupa marks where the Buddha gave his first sermon.",
          "src": [
            1
          ]
        }
      ],
      "sources": [
        {
          "label": "Incredible India (Ministry of Tourism), Maa Annapurna Temple page",
          "url": "https://www.incredibleindia.gov.in/en/uttar-pradesh/varanasi/maa-annapurna-temple",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Incredible India (Ministry of Tourism), Varanasi brochure, May 2026",
          "url": "https://www.incredibleindia.gov.in/content/dam/incredible-india/images/uttar-pradesh/varanasi/city/Varanasi_Brochure_May_2026.pdf",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Incredible India (Ministry of Tourism), Kashi Vishwanath Temple page",
          "url": "https://www.incredibleindia.gov.in/en/uttar-pradesh/varanasi/kashi-vishwanath-temple",
          "kind": "government",
          "checkedOn": "2026-12-31"
        }
      ]
    },
    {
      "id": "tips",
      "points": [
        {
          "text": "Mangala Aarti booking opens at 11:00 AM daily; book right then.",
          "src": [
            0
          ]
        },
        {
          "text": "Print every ticket. A phone screen will not do, and phones are not allowed inside anyway.",
          "src": [
            0,
            1,
            2,
            3
          ]
        },
        {
          "text": "For Bhog or Shringar Aarti, be inside 30 minutes early (10:45 AM or 8:30 PM).",
          "src": [
            1,
            2
          ]
        },
        {
          "text": "Watch the free Live Darshan on the Trust's website if you cannot travel.",
          "src": [
            4
          ]
        },
        {
          "text": "Book only on shrikashivishwanath.org, the Trust's official app or its Help Desk. For payment trouble call or WhatsApp 6393131608, or email support@shrikashivishwanath.org.",
          "src": [
            3
          ]
        },
        {
          "text": "If money is debited but the booking fails, the FAQ says the refund comes within 7 working days after the complaint is checked.",
          "src": [
            3
          ]
        }
      ],
      "sources": [
        {
          "label": "Shri Kashi Vishwanath Temple Trust, Mangala Aarti booking page",
          "url": "https://shrikashivishwanath.org/frontend/home/poojadetail/c1M2MS9DUG1ydzZQVVFqT0w0SVNydz09",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Shri Kashi Vishwanath Temple Trust, Mid Day Bhog Aarti booking page",
          "url": "https://shrikashivishwanath.org/frontend/home/poojadetail/MkRmVGNwa3V4dUFlemlGMFM1WFV5QT09",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Shri Kashi Vishwanath Temple Trust, Shringar/Bhog Aarti booking page",
          "url": "https://shrikashivishwanath.org/frontend/home/poojadetail/eVRmNDFsUEk2QUFQNnQ0cVlWWHQ5QT09",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Shri Kashi Vishwanath Temple Trust, official FAQ (PDF)",
          "url": "https://www.shrikashivishwanath.org/pdffile/FAQ_SHRI_KASHI_VISHWANTH_TEMPLE_2_0_pdf.pdf",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Shri Kashi Vishwanath Temple Trust, home page",
          "url": "https://shrikashivishwanath.org/",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        }
      ]
    },
    {
      "id": "faq",
      "faq": [
        {
          "q": "Is there a dress code?",
          "a": "No. The Trust's FAQ says there is no dress code, but asks for decent clothes.",
          "src": [
            0
          ]
        },
        {
          "q": "Is darshan free?",
          "a": "Yes. Entry and general darshan are free. Sugam Darshan without the queue costs Rs 300 a person.",
          "src": [
            0,
            2
          ]
        },
        {
          "q": "Can I take my phone inside?",
          "a": "No. Phones, other gadgets and pens are not allowed. Use the free lockers at Mandir Chauk, YSK-1 to 3 or the Help Desk.",
          "src": [
            0
          ]
        },
        {
          "q": "When do Mangala Aarti tickets open?",
          "a": "Daily at 11:00 AM: General for the next 30 days, Tatkal for the next day. The ticket costs Rs 500.",
          "src": [
            1
          ]
        },
        {
          "q": "Can I change or cancel an aarti booking?",
          "a": "No. Aarti bookings cannot be cancelled and dates cannot be changed. The fee is treated as a donation and is not refunded.",
          "src": [
            0,
            1
          ]
        },
        {
          "q": "Do children need tickets?",
          "a": "Children under 12 need no ticket for aartis or Sugam Darshan.",
          "src": [
            1,
            2,
            3
          ]
        },
        {
          "q": "Can I book Sugam Darshan for today?",
          "a": "Only at the helpdesk counter; phone booking is not offered. It is not given during aartis or on special days.",
          "src": [
            2
          ]
        }
      ],
      "sources": [
        {
          "label": "Shri Kashi Vishwanath Temple Trust, official FAQ (PDF)",
          "url": "https://www.shrikashivishwanath.org/pdffile/FAQ_SHRI_KASHI_VISHWANTH_TEMPLE_2_0_pdf.pdf",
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
          "label": "Shri Kashi Vishwanath Temple Trust, Sugam Darshan booking page",
          "url": "https://shrikashivishwanath.org/frontend/home/poojadetail/U3ViQWhsYms2WUoydkx5VkhvazgxUT09",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Shri Kashi Vishwanath Temple Trust, Mid Day Bhog Aarti booking page",
          "url": "https://shrikashivishwanath.org/frontend/home/poojadetail/MkRmVGNwa3V4dUFlemlGMFM1WFV5QT09",
          "kind": "temple",
          "checkedOn": "2026-12-31"
        }
      ]
    }
  ]
}
