# Data source inventory

Every temple links only to its official trust or government portal. Dates carry a trust label:

- **Confirmed**: the authority has published this exact date and time.
- **Expected**: projected from the authority’s most recent official notices (TTD).
- **Reported**: reported by the press, not yet confirmed by the authority (Sabarimala Makaravilakku Virtual-Q, Kerala Kaumudi, 22 Dec 2026).
- **Awaiting official announcement**: no dated release; the site never shows a countdown or reminder for these.

Rules last reviewed: 25 Dec 2026 (`DATA_LAST_REVIEWED` in `src/data/temples.ts`; a temple can override it with `reviewedOn`).

## Official portals and link check (25 Dec 2026)

Checked from an automated environment outside India. Some government sites refuse such traffic; that is noted, not treated as broken.

| Temple | Official portal | Link check |
|---|---|---|
| Tirumala Sri Venkateswara Swamy Temple (TTD) | https://ttdevasthanams.ap.gov.in | Reachable; page title “Tirumala Tirupati Devasthanams (Official Booking Portal)” |
| Shri Ram Janmabhoomi, Ayodhya | https://online.srjbtkshetra.org | Refused automated access; not checked further |
| Kashi Vishwanath Temple, Varanasi | https://shrikashivishwanath.org | Reachable (cached copy); temple trust site |
| Mahakaleshwar Jyotirlinga, Ujjain | https://www.shrimahakaleshwar.mp.gov.in | Reachable; title “Shri Mahakaleshwar Jyotirlinga, Ujjain” |
| Shirdi Sai Baba Sansthan | https://online.sai.org.in | Refused automated access; not checked further |
| Mata Vaishno Devi, Katra | https://www.maavaishnodevi.org | Reachable (cached copy); Shri Mata Vaishno Devi Shrine Board |
| Sabarimala Sree Dharma Sastha Temple | https://sabarimalaonline.org | Refused automated access (HTTP 403 from CloudFront); not a dead link |
| Somnath Jyotirlinga | https://somnath.org | Reachable; Shree Somnath Trust names somnath.org as its official site |
| Shree Jagannath Temple, Puri | https://www.shreejagannatha.in/ | Reachable (cached copy); Shree Jagannath Temple Administration notice page |
| Ramanathaswamy Temple, Rameswaram | https://rameswaramramanathar.hrce.tn.gov.in | Not checked in this review |
| Meenakshi Amman Temple, Madurai | https://maduraimeenakshi.hrce.tn.gov.in | Not checked in this review |
| Sree Padmanabhaswamy Temple, Thiruvananthapuram | https://spst.in | Not checked in this review |
| Guruvayur Sree Krishna Temple | https://guruvayurdevaswom.in | Not checked in this review |
| Shree Siddhivinayak Temple, Mumbai | https://www.siddhivinayak.org | Not checked in this review |
| Shri Kedarnath & Badrinath (Char Dham) | https://registrationandtouristcare.uk.gov.in | Reachable (cached copy); Uttarakhand Tourism Development Board registration portal |
| Golden Temple (Harmandir Sahib), Amritsar | https://sgpc.net | Not checked in this review |
| Kamakhya Temple, Guwahati | https://maakamakhya.org | Not checked in this review |
| Khatu Shyam Ji, Sikar | https://shrishyammandir.com | Not checked in this review |
| Dwarkadhish Temple, Dwarka | https://dwarkadhish.org | Not checked in this review |
| Banke Bihari Temple, Vrindavan | https://bihariji.org | Not checked in this review |

## How to update a date

1. Read the authority’s notice on its official site.
2. Edit the rule in `src/data/temples.ts`: set `status`, `source` (who said it, when), `sourceKind` and, when there is one, `sourceUrl`.
3. Mirror dated rules in `worker/darshancalendar-push.js` (`QUOTA_RULES`); `tests/workerSync.test.ts` fails if they drift.
4. Bump `DATA_LAST_REVIEWED` and `DATA_LAST_REVIEWED_LABEL` and run `npm test && npm run build`.

Never add a date, price or crowd level that no source supports.
