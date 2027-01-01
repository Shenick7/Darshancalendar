import type { TempleGuide } from './types'

/**
 * Pilgrim guide for muktagiri, written in our own words.
 * Every item points (src) to the official trust or government page it rests on, listed in that
 * section's sources. A 'listed' source is the tirth's own-looking site that we could not confirm.
 */
export const muktagiriGuide: TempleGuide = {
  "templeId": "muktagiri",
  "checkedOn": "2026-12-31",
  "sections": [
    {
      "id": "reach",
      "points": [
        {
          "text": "MP side: Betul district names Betul station as nearest; Muktagiri is about 102 km from Betul town.",
          "src": [
            0
          ]
        },
        {
          "text": "For train searches, use BZU for Betul on the Itarsi–Nagpur line. Arrange the onward trip to Muktagiri separately.",
          "src": [
            1
          ]
        }
      ],
      "sources": [
        {
          "label": "Betul district administration, Muktagiri page",
          "url": "https://betul.nic.in/en/tourist-place/muktagiri/",
          "kind": "government",
          "checkedOn": "2026-12-31"
        },
        {
          "label": "Betul district rail connections",
          "url": "https://betul.nic.in/en/how-to-reach/",
          "kind": "government",
          "checkedOn": "2026-12-31"
        }
      ]
    },
    {
      "id": "tips",
      "points": [
        {
          "text": "MP Tourism says Betul's weather stays pleasant through the year; the trust names no best season.",
          "src": [
            0
          ]
        }
      ],
      "sources": [
        {
          "label": "Madhya Pradesh Tourism, trip to Betul",
          "url": "https://www.mptourism.com/visit-kukru-khamla.html",
          "kind": "government",
          "checkedOn": "2026-12-31"
        }
      ]
    }
  ]
}
