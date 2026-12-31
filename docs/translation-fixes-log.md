# DarshanSlot translation fixes (31 Dec 2026)

Every line changed in the AI review, with the reason. Checked against the English by AI only, not by a native speaker.

## Tamil: Buttons, labels and temple names

Files: src/i18n/ta.ts, src/i18n/names-ta.ts

| key or path | English | old (short) | new | why |
|---|---|---|---|---|
| ta.ts footerDisclaimer (last sentence) | ...planning guidance, not a live occupancy feed. | ...நேரடி நிரப்பு ஊட்டம் அல்ல. | ...நேரடி கூட்ட நிலவரம் அல்ல. | "நிரப்பு ஊட்டம்" ("fill feed") was a literal translation that makes no sense. Now reads "not a live crowd status" |
| ta.ts trustConfirmed | Officially confirmed | உறுதிப்படுத்தப்பட்டது | அதிகாரப்பூர்வமாக உறுதிப்படுத்தப்பட்டது | "Officially" was missing |
| ta.ts trustExpected | Expected, not confirmed | எதிர்பார்க்கப்படுகிறது | எதிர்பார்க்கப்படுகிறது, உறுதிப்படுத்தப்படவில்லை | The "not confirmed" caution was missing. This badge is also used as the date prefix on quota cards |
| ta.ts prefixReported | Reported (prefix before a date) | அறிக்கையிடப்பட்டது {date} | செய்திகளின்படி | Before a date it read "was reported [on] {date}", as if the report came out that day. Now reads "per news reports {date}" |
| ta.ts relBannerSoonReported | Reported at {time} IST · {left} left | {time} IST-இல் அறிக்கையிடப்பட்டது | செய்திகளின்படி {time} IST-இல் · {left} மீதமுள்ளது | Same problem: it said the report was made at {time}, not that the press reported an opening at {time} |
| ta.ts relForReported | For {label} · reported {date} IST | ...{date} IST அறிக்கையிடப்பட்டது | {label}-க்காக · செய்திகளின்படி {date} IST | Same as above |
| ta.ts didYouMean | Did you mean: | நீங்கள் குறிப்பிட்டது: ("What you meant:") | இதைக் குறிப்பிட்டீர்களா: | The English is a question. The old line stated it as a fact |
| ta.ts whatToWearNote | Drawn from each temple's own written rule. | ...விதியிலிருந்து வரையப்பட்டது | ...சொந்த எழுத்துப்பூர்வ விதியிலிருந்து எடுக்கப்பட்டது | வரையப்பட்டது means "drawn" as in a picture. "Drawn from" here means "taken from". Also added the missing "own" |
| ta.ts ccIntro (first sentence) | Temples pilgrims often visit together, in a sensible order. | பக்தர்கள் சேர்ந்து செல்லும் கோயில்கள், சரியான வரிசையில். | பக்தர்கள் பெரும்பாலும் ஒரே பயணத்தில் தரிசிக்கும் கோயில்கள், பொருத்தமான வரிசையில். | The "often" hedge was missing. "சேர்ந்து செல்லும்" read as pilgrims travelling together. "சரியான" ("correct") overstated "sensible" |
| ta.ts yatraShareText | Our yatra to {name} on {date}. ... | {date} அன்று {name} செல்லும் எங்கள் யாத்திரை. | {date} அன்று {name}-க்கு எங்கள் யாத்திரை. | It read as "our yatra in which {name} goes". {name} is the temple |
| ta.ts colIntro, colVisited, colShared, colJournalLink | darshan journal | நாட்குறிப்பு | குறிப்பேடு / குறிப்பேட்டில் | The journal feature is called "என் தரிசனக் குறிப்பேடு" (jnTitle, jnOpen, jnShare). These four lines used a different word, so the link pointed to a feature name the user would not find |
| ta.ts ouNote | We only quote the official page and link to it. | ...மேற்கோள் காட்டி இணைப்பு மட்டுமே தருகிறோம். | நாங்கள் செய்வது அதிகாரப்பூர்வ பக்கத்தை மேற்கோள் காட்டி, அதற்கு இணைப்பு தருவது மட்டுமே. | "only" was attached to the link alone ("we quote it and give only a link"). The English means quoting and linking is all we do |
| names-ta.ts quotaTitles.srisailam-monthly | Darshan and seva tickets | தரிசன மற்றும் சேவை டிக்கெட்டுகள் | தரிசனம் மற்றும் சேவை டிக்கெட்டுகள் | Grammar: "தரிசன மற்றும்" is an incomplete form |
| names-ta.ts quotaTitles.amarnath-registration | Amarnath Yatra advance registration | அமர்நாத் யாத்திரை முன்பதிவுப் பதிவு | அமர்நாத் யாத்திரை முன்கூட்டிய பதிவு | "முன்பதிவுப் பதிவு" ("booking registration") was redundant and odd |

## Tamil: Temple guide text

27 strings changed. Tests: `npx vitest run tests/i18n.test.ts tests/prose.test.ts` pass (47/47); `npx tsc -b` clean.

| key or path | English | old (short) | new | why |
|---|---|---|---|---|
| temples.tirumala.darshanTimings | ...join the queue only in the time slot on their ticket | டிக்கெட்டில் உள்ள நேர இடத்தில் | டிக்கெட்டில் உள்ள நேர ஒதுக்கீட்டில் | "நேர இடம்" ("time place") is a literal calque for "time slot"; the file already uses நேர ஒதுக்கீடு for "Slotted" |
| temples.tirumala.crowdNotes | ...Vaikunta Dwara Darshanam days and the New Year week as the worst | மிக மோசமானவை | மிக அதிக நெரிசலானவை | "மிக மோசமானவை" calls the holy days "very bad"; the English means the most crowded |
| temples.sabarimala.summary | Spot booking stopped on 25 Dec 2026 ... 27 Dec ... 30 Dec | 25 Dec / 27 Dec / 30 Dec | 25 டிசம்பர் / 27 டிசம்பர் / 30 டிசம்பர் | Latin "Dec" mixed into Tamil text (same line already used ஜனவரி) |
| temples.sabarimala.bookingNotes | book a Virtual-Q date and time slot | நேர இடத்தையும் | நேர ஒதுக்கீட்டையும் | same "time slot" calque |
| temples.somnath.summary | The Trust has publicly warned about fake booking calls | பொதுவாக எச்சரித்துள்ளது | பகிரங்கமாக எச்சரித்துள்ளது | பொதுவாக = "generally/usually", not "publicly" (wrong meaning) |
| temples.jagannath.darshanTimings | Darshan follows the temple niti, with ritual closures. | கோயில் நீதியைப் பின்பற்றுகிறது, சடங்கு மூடல்கள் உண்டு | கோயிலின் தினசரி சடங்கு அட்டவணையைப் பின்பற்றுகிறது; சடங்குகளின்போது தரிசனம் நிறுத்தப்படும் | Tamil நீதி means "justice"; Odia "niti" is the ritual schedule |
| temples.kedarnath-badrinath.checklist[1] | Check weather and road status the same morning. | அதே காலையில் | புறப்படும் நாளின் காலையிலேயே | "அதே காலையில்" has no antecedent in Tamil; English means the morning you set out |
| temples.golden-temple.dressCode | Cover the head with a scarf or rumal | தாவணி அல்லது ருமாலால் | துணி அல்லது ருமாலால் | தாவணி means half-saree in Tamil, not scarf |
| temples.golden-temple.darshanTimings | In winter (18 Dec–17 Feb) | (18 Dec–17 பிப்ரவரி) | (18 டிசம்பர்–17 பிப்ரவரி) | mixed Latin/Tamil month names in one range |
| temples.golden-temple.bookingNotes | On 31 Dec 2026 it said... | 31 Dec 2026 | 31 டிசம்பர் 2026 | Latin "Dec" (summary of same temple already uses டிசம்பர்) |
| temples.kamakhya.officialNote | Special Darshan booking is on the Devalaya portal | தேவாலயா போர்ட்டலில் | கோயில் நிர்வாகத்தின் (தேவாலயா) போர்ட்டலில் | In Tamil தேவாலயம் normally means a church; keep the name once, in brackets |
| temples.kamakhya.summary | The Devalaya calls ... / The Devalaya says no app... | தேவாலயா குறிப்பிடுகிறது / தேவாலயா கூறுகிறது | கோயில் நிர்வாகம் குறிப்பிடுகிறது / கூறுகிறது | same church misreading |
| temples.kamakhya.darshanTimings | per the Devalaya's site | தேவாலயத்தின் தளத்தின்படி | கோயில் நிர்வாகத்தின் தளத்தின்படி | தேவாலயம் = church to a Tamil reader |
| temples.kamakhya.bookingNotes | The Devalaya says its only websites are... | தேவாலயம் கூறுகிறது | கோயில் நிர்வாகம் கூறுகிறது | same |
| temples.kamakhya.crowdNotes | The Devalaya calls Ambubachi Mela... | தேவாலயா குறிப்பிடுகிறது | கோயில் நிர்வாகம் குறிப்பிடுகிறது | same |
| temples.omkareshwar.summary | booked online for a chosen time slot | நேர இடத்திற்கு | நேர ஒதுக்கீட்டிற்கு | "time slot" calque |
| temples.omkareshwar.idProof | the Aadhaar or passport entered at booking | பதிவிட்ட Aadhaar | பதிவிட்ட ஆதார் | Latin word in Tamil sentence; ஆதார் used everywhere else |
| temples.omkareshwar.bookingNotes | Shighra Darshan slots are 7–9 AM... valid only for its slot | நேர இடங்கள் / நேர இடத்திற்கு | நேர ஒதுக்கீடுகள் / நேர ஒதுக்கீட்டிற்கு | "slot" calque |
| temples.omkareshwar.checklist[2] | the ticket works only inside its own two-hour slot | அதன் சொந்த இரண்டு மணி நேர இடத்திற்குள் மட்டுமே செல்லும் | அதற்குரிய இரண்டு மணி நேர ஒதுக்கீட்டிற்குள் மட்டுமே செல்லுபடியாகும் | read as "only within its own two-hour place"; nonsensical |
| quotaSources["TTD booking portal notice, read on 27 Dec 2026"] | read on 27 Dec 2026 | 27 Dec 2026 | 27 டிசம்பர் 2026 | Latin "Dec" in Tamil value |
| quotaSources["based on TTD's portal notice for January 2027 homam tickets..."] | (25 Dec 2026, 10 AM) | (25 Dec 2026, 10 AM) | (25 டிசம்பர் 2026, 10 AM) | Latin "Dec" in Tamil value |
| calendarNames["Ganesh Chaturthi"] | Ganesh Chaturthi | கணேஷ சதுர்த்தி | விநாயகர் சதுர்த்தி | Tamil name of the festival; ta.ts already uses விநாயகர் சதுர்த்தி |
| templates.guideReviewed | Last checked {date}. Book only on the official portal above. | விதிகள் கடைசியாக {date} அன்று மதிப்பாய்வு செய்யப்பட்டன. முன்பதிவு விதிகளுக்கான ஆதாரம்: ... | கடைசியாகச் சரிபார்க்கப்பட்டது: {date}. மேலே உள்ள அதிகாரப்பூர்வ போர்ட்டலில் மட்டுமே முன்பதிவு செய்யவும். | stale: English changed; old second sentence said "source for booking rules" and lost "book only" |
| templates.statusPassed | This reported window has passed... | இந்த அறிவிக்கப்பட்ட சாளரம் | தெரிவிக்கப்பட்ட இந்தச் சாளரம் | அறிவிக்கப்பட்ட = "officially announced"; overstates "reported" |
| templates.statusExpectedFixed | Expected — reported/pattern date, not yet an official announcement | அறிவிக்கப்பட்ட/முறை தேதி, இன்னும் அதிகாரப்பூர்வ அறிவிப்பு அல்ல | தெரிவிக்கப்பட்ட/முறைப்படியான தேதி, ... | old line said "announced date, not yet an announcement" (self-contradictory hedge) |
| templates.cadenceFixed | Reported opening: {day} {month} {year}... | அறிவிக்கப்பட்ட திறப்பு | தெரிவிக்கப்பட்ட திறப்பு | same overstatement of "reported" |
| templates.guidePlanner | Open interactive planner | ஊடாடும் திட்டமிடுபவரைத் திறக்கவும் | ஊடாடும் திட்டமிடல் கருவியைத் திறக்கவும் | திட்டமிடுபவர் = a person who plans; the planner is a tool |

## Telugu: Buttons, labels and temple names

| key or path | English | old (short) | new | why |
|---|---|---|---|---|
| te.trustConfirmed | Officially confirmed | నిర్ధారించబడింది | అధికారికంగా నిర్ధారించబడింది | "Officially" was dropped |
| te.trustExpected | Expected, not confirmed | అంచనా | అంచనా, నిర్ధారించబడలేదు | the "not confirmed" caution was dropped |
| te.ccReplaces | Using a circuit replaces the temples already in your plan. | …ఆలయాలు మారిపోతాయి ("will change") | …ఆలయాలు తొలగిపోయి, వాటి స్థానంలో ఈ మార్గంలోని ఆలయాలు వస్తాయి | the warning that saved temples get replaced (lost) was not clear |
| te.ccIntro | Temples pilgrims often visit together… | భక్తులు కలిసి దర్శించే… | భక్తులు తరచుగా కలిసి దర్శించే… | hedge "often" was dropped |
| te.footerDisclaimer (last sentence) | Crowd colours are planning guidance, not a live occupancy feed. | …ప్రత్యక్ష నింపు సమాచారం కాదు | …ప్రణాళిక కోసం మార్గదర్శకం మాత్రమే, ప్రత్యక్ష రద్దీ సమాచారం కాదు | "నింపు" (filling) was a literal, unclear rendering of "occupancy" |
| te.whatToWearNote | Drawn from each temple's own written rule. | …నియమం నుండి గీసినవి ("sketched from") | …సొంత రాతపూర్వక నియమం ఆధారంగా | "drawn from" meant "sourced from", not "sketched"; confusing next to the dress drawings |
| te.emptySaved | …to pin it here. | ఇక్కడ అతికించడానికి ("to paste here") | ఇక్కడ ఉంచడానికి | "అతికించు" means paste/stick |
| te.stTabVisit | Visit | దర్శనం | సందర్శన | tab is about the visit (dress, ID, timings, travel), "దర్శనం" means darshan itself |
| te.chantCredit | Chant: {title}, recorded by {author} | …, రికార్డింగ్ {author} | …, రికార్డ్ చేసినవారు {author} | "recording {author}" did not say who recorded it |
| te.pushNotSubscribed | Native browser push — … | సహజ బ్రౌజర్ పుష్ ("natural browser push") | బ్రౌజర్ పుష్ నోటిఫికేషన్ | machine-literal "native" |
| te.timelineStop24 | ₹300 SED & Rooms | ₹300 ప్రత్యేక ప్రవేశం & గదులు | ₹300 ప్రత్యేక ప్రవేశ దర్శనం & గదులు | SED is Special Entry Darshan (matches quotaTitles ttd-sed) |
| te.feedNote | Dates stay marked "Expected" until TTD confirms them. | “అంచనా” అనే గుర్తించబడి | “అంచనా” అని గుర్తించబడి | grammar (అనే → అని) |
| te.dressSourceLine | Source: {source}, checked {date} | …, తనిఖీ చేసింది {date} | …, {date}న తనిఖీ చేశాం | literal word order read as "the one who checked is {date}" |
| te.ourNotesReviewed | Our notes, last reviewed {date} | …చివరిగా సమీక్షించింది {date} | …చివరిగా {date}న సమీక్షించాం | same literal pattern |
| te.lastCheckedLine | Last checked {date} | చివరిగా తనిఖీ చేసింది {date} | చివరిగా {date}న తనిఖీ చేశాం | same literal pattern |
| te.todayFromTimetable | From the published timetable ({source}, checked {date}). Not a live feed; festivals can change it. | ({source}, తనిఖీ చేసింది {date})… పండుగల్లో మారవచ్చు | ({source}, {date}న తనిఖీ చేశాం)… పండుగలప్పుడు ఇది మారవచ్చు | same literal pattern; subject "it" made explicit |
| te.festReviewed | Festival dates checked {date}. | పండుగ తేదీలు తనిఖీ చేసినది {date}. | పండుగ తేదీలను {date}న తనిఖీ చేశాం. | same literal pattern |
| te.festAwait_painkuni | Painkuni Utsavam 2027 | పంగుని ఉత్సవం 2027 | పైంకుని ఉత్సవం 2027 | festival is at Padmanabhaswamy (Kerala), which uses "Painkuni"; "పంగుని" is the Tamil form |
| te.colIntro | …tick them off in your darshan journal… | …దర్శన డైరీలో… | …దర్శన పుస్తకంలో… | journal is called "దర్శన పుస్తకం" everywhere else (jnTitle, jnOpen, jnCardTitle); "డైరీ" made it look like a different feature |
| te.colVisited | In your journal | మీ డైరీలో ఉంది | మీ దర్శన పుస్తకంలో ఉంది | same consistency fix |
| te.colShared | …share one page and one journal stamp… | …ఒకే డైరీ ముద్రను… | …ఒకే దర్శన పుస్తక ముద్రను… | same consistency fix |
| te.colJournalLink | Tick temples in my darshan journal | నా దర్శన డైరీలో… | నా దర్శన పుస్తకంలో… | same consistency fix |
| te.bkIntro | …in one place, with reminders. | …గుర్తుచేతలతో… | …రిమైండర్‌లతో… | "గుర్తుచేత" is not a standard word; the rest of the file uses "రిమైండర్" |
| te.bkCalendarHint | …to get a reminder the day before and on the morning… | …గుర్తుచేత పొందడానికి… | …రిమైండర్ పొందడానికి… | same |
| names-te temples.vaishno-devi.name | Mata Vaishno Devi, Katra | తల్లి వైష్ణో దేవి, కత్రా | మాతా వైష్ణో దేవి, కత్రా | "Mata" is part of the shrine's proper name; "తల్లి" (mother) was a literal translation |
| names-te temples.vaishno-devi.deity | Mata Vaishno Devi | తల్లి వైష్ణో దేవి | మాతా వైష్ణో దేవి | same |
| names-te temples.kamakhya.deity | Maa Kamakhya | తల్లి కామాఖ్య | కామాఖ్య మాత | same literal "mother"; natural Telugu form |
| names-te temples.kedarnath-badrinath.short | Kedarnath & Badrinath | కేదారనాథ్ … | కేదార్‌నాథ్ … | matches te.ts (colKedarnath, festAwait_kedarnathOpening) spelling |
| names-te temples.kedarnath-badrinath.name | Shri Kedarnath & Badrinath (Char Dham) | శ్రీ కేదారనాథ్ … | శ్రీ కేదార్‌నాథ్ … | same consistency fix |
| names-te temples.kedarnath-badrinath.place | Kedarnath / Badrinath | కేదారనాథ్ / … | కేదార్‌నాథ్ / … | same consistency fix |

## Telugu: Temple guide text

| key or path | English | old (short) | new | why |
|---|---|---|---|---|
| templates.guideDisclaimer | ...it is not authorised by any temple authority... | ఇది ఏ దేవాలయ అధికారిచే అధికారం పొందలేదు | దీనికి ఏ దేవాలయ అధికార సంస్థ నుండీ అధికారం లేదు | "అధికారి" = an officer (one person); English means any temple authority (body). Keeps the not-authorised meaning whole |
| templates.guideReviewed | Last checked {date}. Book only on the official portal above. | నియమాలు చివరిసారిగా {date}న సమీక్షించబడ్డాయి. బుకింగ్ నియమాల మూలం: పైన ఉన్న అధికారిక పోర్టల్. | చివరిసారిగా {date}న తనిఖీ చేశాం. పైన ఉన్న అధికారిక పోర్టల్‌లో మాత్రమే బుక్ చేయండి. | Stale: lacked the "book only on the official portal" instruction; said "rules reviewed" + "source of booking rules" |
| temples.jagannath.darshanTimings | Darshan follows the temple niti, with ritual closures. | దర్శనం దేవాలయ నీతిని అనుసరిస్తుంది, ఆచార మూసివేతలతో. | దర్శనం దేవాలయ నీతి (రోజువారీ ఆచార క్రమం) ప్రకారం జరుగుతుంది; ఆచారాల సమయంలో దర్శనం మూసివేస్తారు. | Telugu "నీతి" alone reads as "morality"; glossed as the ritual schedule; trailing fragment made a clause |
| temples.sabarimala.summary | Spot booking stopped on 25 Dec 2026 ... closed ... on 27 Dec ... at 4 PM on 30 Dec | 25 Dec 2026న ... 27 Decన ... 30 Decన | 25 డిసెంబర్ 2026న ... 27 డిసెంబర్‌న ... 30 డిసెంబర్‌న | Mixed English month abbreviation in Telugu text (rest of file uses డిసెంబర్) |
| temples.sabarimala.dressCode | The irumudi is carried for the holy climb. Follow Devaswom notices for the season. | పవిత్ర ఎక్కడం కోసం ఇరుముడి తీసుకెళ్లబడుతుంది. కాలం కోసం దేవస్వం నోటీసులను... | పవిత్ర కొండ ఎక్కేటప్పుడు ఇరుముడిని వెంట తీసుకెళ్తారు. ఈ సీజన్‌కు సంబంధించిన దేవస్వం నోటీసులను... | Machine-literal ("holy climbing" as a verbal noun; "for the time/period") |
| temples.golden-temple.darshanTimings | In winter (18 Dec–17 Feb) | (18 Dec–17 ఫిబ్రవరి) | (18 డిసెంబర్–17 ఫిబ్రవరి) | Mixed script inside one date range |
| temples.golden-temple.bookingNotes | On 31 Dec 2026 it said... | 31 Dec 2026న | 31 డిసెంబర్ 2026న | Mixed English month abbreviation |
| quotaSources["TTD booking portal notice, read on 27 Dec 2026"] | read on 27 Dec 2026 | 27 Dec 2026న | 27 డిసెంబర్ 2026న | Mixed English month abbreviation |
| quotaSources["based on TTD’s portal notice for January 2027 homam tickets (25 Dec 2026, 10 AM)..."] | (25 Dec 2026, 10 AM) | (25 Dec 2026, 10 AM) | (25 డిసెంబర్ 2026, 10 AM) | Mixed English month abbreviation |
| temples.tirumala.bookingNotes | Arjitha Seva e-dip | అర్జిత సేవ | ఆర్జిత సేవ | TTD's Telugu form is ఆర్జిత (same file's dressCode already uses ఆర్జిత) |
| temples.tirumala.bookingNotes | Kalyanotsavam / Unjal / Sahasra Deepalankara | సహస్ర దీపాలంకరణను | సహస్ర దీపాలంకార సేవలను | TTD seva name is సహస్ర దీపాలంకార సేవ; "దీపాలంకరణ" is a generic word for lighting decoration |
| temples.tirumala.bookingNotes | Angapradakshinam on the 23rd | అంగప్రదక్షిణంను | అంగప్రదక్షిణాన్ని | Grammar (accusative of -ం noun) |
| temples.kashi.checklist[2] | Report for Mangala Aarti by 2:30 AM... | ...మంగళ హారతికి హాజరుకండి. | ...మంగళ హారతికి చేరుకోండి. | "హాజరుకండి" is not a valid imperative; "be there / arrive by" |
| temples.vaishno-devi.officialNote, checklist[0] | Shrine Board | ష్రైన్ బోర్డు | శ్రైన్ బోర్డు | Inconsistent spelling; every other line uses శ్రైన్ |
| temples.shirdi.bookingNotes | Aarti from 2 to 60 days ahead | ఆరతిని | హారతిని | Same word spelled హారతి everywhere else in the file |
| temples.meenakshi.darshanTimings | The Madurai district page | మదురై జిల్లా పేజీ | మధురై జిల్లా పేజీ | Match names-te.ts and the rest of the file (మధురై) |
| temples.kedarnath-badrinath.summary, darshanTimings | Kedarnath | కేదార్‌నాథ్ | కేదారనాథ్ | Match names-te.ts and the rest of this temple's lines (కేదారనాథ్) |
| temples.kedarnath-badrinath.dressCode | ...warm clothes ... even in season. | కాలంలో కూడా | యాత్రా కాలంలో కూడా | "కాలంలో కూడా" ("even in time") is meaningless without saying which season |
| temples.padmanabhaswamy.dressCode | skirt and blouse, or half-saree | లంగా మరియు రవిక, లేదా ఓణీ | లంగా మరియు రవిక, లేదా లంగా ఓణీ | ఓణీ alone is only the drape; half-saree = లంగా ఓణీ (as in this temple's summary) |
| temples.siddhivinayak.checklist[0] | Avoid Tuesday if you need a short darshan. | మీకు చిన్న దర్శనం అవసరమైతే | త్వరగా దర్శనం కావాలంటే | "చిన్న దర్శనం" = "small darshan"; meaning is a quick darshan / short wait |
| temples.siddhivinayak.checklist[2] | Angarki Chaturthi is a Tuesday Sankashti — plan extra time. | అంగారకి చతుర్థి మంగళవారం సంకష్టి — అదనపు సమయాన్ని ప్రణాళిక చేయండి. | అంగారకి చతుర్థి అంటే మంగళవారం వచ్చే సంకష్టి — అదనపు సమయం కేటాయించుకోండి. | Machine-literal ("plan the extra time"); definition made explicit |
| temples.amarnath.bookingNotes | health certificate from an authorised doctor | అధికృత వైద్యుని | అధీకృత వైద్యుని | Misspelling (అధీకృత = authorised) |
| crowdReasons["Friday travel build-up"] | Friday travel build-up | శుక్రవారం ప్రయాణ పెరుగుదల | శుక్రవారం పెరిగే ప్రయాణ రద్దీ | "ప్రయాణ పెరుగుదల" ("travel growth") does not say crowds build up |
| crowdReasons["Regular weekday darshan"] | Regular weekday darshan | సాధారణ వారపు దర్శనం | సాధారణ పనిదిన దర్శనం | "వారపు" = weekly, not weekday |

## Hindi: Buttons, labels and temple names

| key or path | English | old (short) | new | why |
|---|---|---|---|---|
| hi.trustExpected | Expected, not confirmed | अपेक्षित | अपेक्षित, पुष्टि नहीं | Dropped the "not confirmed" caution from the trust badge |
| hi.trustConfirmed | Officially confirmed | पुष्टि हुई | आधिकारिक पुष्टि | Dropped "officially" (who confirmed it) |
| hi.pilAddLegend | Add a temple visit | मंदिर भेंट जोड़ें | मंदिर यात्रा जोड़ें | "भेंट" in a temple context reads as an offering/gift, not a visit |
| hi.pilVisitDate | Visit date | भेंट की तिथि | यात्रा की तिथि | Same "भेंट" = offering misreading |
| hi.pushHeroTitle | Free lock-screen quota alerts (24h & 15m before IST) | …(IST से 24h और 15m पहले) | …(IST में खुलने से 24 घंटे और 15 मिनट पहले) | Literal "24h before IST" was nonsensical; Latin h/m abbreviations; meaning is "before the IST opening" (as in pushActive) |
| hi.pushActive | …24h & 15m before IST opening. | …IST खुलने से 24h और 15m पहले… | …IST में खुलने के समय से 24 घंटे और 15 मिनट पहले… | Latin h/m abbreviations replaced with Hindi units; digits unchanged |
| hi.within48 | Within 48h | 48h के भीतर | 48 घंटे के भीतर | Latin "h" in Hindi text |
| hi.googleCalendar | Google Calendar | Google Calendar कैलेंडर | Google कैलेंडर | Word doubled ("Calendar कैलेंडर") |
| hi.ccIntro | Temples pilgrims often visit together, in a sensible order… | वे मंदिर जिन्हें श्रद्धालु अक्सर साथ जाते हैं… | वे मंदिर जहाँ श्रद्धालु अक्सर एक ही यात्रा में जाते हैं… | Ungrammatical (जिन्हें … जाते हैं); "साथ जाते हैं" also read as "go with them" |
| hi.chantCredit | Chant: {title}, recorded by {author} | मंत्र: {title}, रिकॉर्डिंग {author} | मंत्र: {title}, {author} द्वारा रिकॉर्ड किया गया | Attribution was unclear ("recording {author}"); now says who recorded it |
| hi.festReviewed | Festival dates checked {date}. | त्योहार तिथियाँ जाँची गईं {date}. | त्योहार तिथियाँ {date} को जाँची गईं। | Broken Hindi word order; Latin full stop |
| hi.festRushAlert | {name}, {dates}. Expect long queues… | {dates}. लंबी कतारें… | {dates}। लंबी कतारें… | Latin full stop mid-sentence in Hindi |
| hi.festAwait_painkuni | Painkuni Utsavam 2027 | पंगुनी उत्सवम 2027 | पैंकुनी उत्सवम 2027 | Festival is at Sree Padmanabhaswamy (Kerala), which uses the Malayalam name Painkuni; पंगुनी is the Tamil month form |
| names-hi temples.ayodhya.name | Shri Ram Janmabhoomi, Ayodhya | श्री राम जन्मभूमी | श्री राम जन्मभूमि | Misspelling; the Trust writes जन्मभूमि |
| names-hi quotaTitles.ttd-kalyanam | Kalyanotsavam / Unjal / Sahasra Deepalankara | …सहस्र दीपलंकार | …सहस्र दीपालंकार | Misspelt (दीप + अलंकार = दीपालंकार) |
| names-hi quotaDetails.ttd-kalyanam | …Sahasra Deepalankara Seva… | सहस्र दीपलंकार सेवा | सहस्र दीपालंकार सेवा | Same misspelling |
| names-hi quotaDetails.amarnath-registration | …as of 31 Dec 2026. | 31 Dec 2026 तक | 31 दिसंबर 2026 तक | English month abbreviation left in Hindi text; digits unchanged |

## Hindi: Temple guide text

| key or path | English | old (short) | new | why |
|---|---|---|---|---|
| temples.jagannath.darshanTimings | Darshan follows the temple niti, with ritual closures. | दर्शन मंदिर की नीति के अनुसार, अनुष्ठान बंदियों के साथ होता है। | दर्शन मंदिर की नीति (दैनिक अनुष्ठान-क्रम) के अनुसार होता है, और अनुष्ठानों के समय दर्शन बंद रहता है। | "नीति" alone reads as "policy" in Hindi; "अनुष्ठान बंदियों" can read as "ritual prisoners". Meaning made clear. |
| temples.srisailam.officialNote | The Andhra Pradesh Endowments portal tms.ap.gov.in ... | आंध्र प्रदेश बंदोबस्ती विभाग | आंध्र प्रदेश धर्मस्व विभाग | "बंदोबस्ती" means land settlement, not religious endowments; now matches the same department's name in dressCode. |
| temples.omkareshwar.idProof | Carry the printed ticket and the Aadhaar or passport entered at booking. | दर्ज Aadhaar या पासपोर्ट | दर्ज आधार या पासपोर्ट | Latin word in a Hindi sentence; every other string writes आधार. |
| temples.tirumala.bookingNotes | Kalyanotsavam / Unjal / Sahasra Deepalankara | सहस्र दीपलंकार | सहस्र दीपालंकार | Misspelt seva name (दीप + अलंकार = दीपालंकार); now matches names-hi.ts quota title. |
| temples.vaishno-devi.freeDarshan | free halls at Adhkuwari, Sanjichhat and Bhawan | अधकुवारी | अधकुंवारी | Missing nasal in the place name (Adhkuwari / अधकुंवारी, also written अर्धकुंवारी). |
| temples.sabarimala.summary | Spot booking stopped on 25 Dec 2026 ... closed ... on 27 Dec and reopened ... on 30 Dec | 25 Dec 2026 / 27 Dec / 30 Dec | 25 दिसंबर 2026 / 27 दिसंबर / 30 दिसंबर | Mixed script (Latin month in Hindi sentence); same string already writes "14 जनवरी 2027". Digits unchanged. |
| temples.sabarimala.bookingNotes | stopped since 25 Dec 2026 by a Kerala High Court order | 25 Dec 2026 | 25 दिसंबर 2026 | Mixed script. |
| temples.golden-temple.summary | On 31 Dec 2026 sgpcsarai.com said ... | 31 Dec 2026 | 31 दिसंबर 2026 | Mixed script. |
| temples.golden-temple.darshanTimings | In winter (18 Dec–17 Feb) | (18 Dec–17 फ़रवरी) | (18 दिसंबर–17 फ़रवरी) | One month Latin, the other Devanagari in the same bracket. |
| temples.golden-temple.bookingNotes | On 31 Dec 2026 it said ... | 31 Dec 2026 | 31 दिसंबर 2026 | Mixed script. |
| temples.amarnath.summary | ...the 2027 dates on its site as of 31 Dec 2026. | 31 Dec 2026 | 31 दिसंबर 2026 | Mixed script. |
| quotaSources["TTD booking portal notice, read on 27 Dec 2026"] | TTD booking portal notice, read on 27 Dec 2026 | 27 Dec 2026 | 27 दिसंबर 2026 | Mixed script; the other two TTD source lines already use दिसंबर. |
| quotaSources["based on TTD’s portal notice for January 2027 homam tickets (25 Dec 2026, 10 AM)…"] | (25 Dec 2026, 10 AM) | (25 Dec 2026, 10 AM) | (25 दिसंबर 2026, 10 AM) | Mixed script ("जनवरी 2027" in the same line). |
| templates.guideReviewed | Last checked {date}. Book only on the official portal above. | नियमों की अंतिम समीक्षा {date} को हुई। बुकिंग नियमों का स्रोत: ऊपर दिया आधिकारिक पोर्टल। | अंतिम जाँच {date} को हुई। केवल ऊपर दिए आधिकारिक पोर्टल पर बुक करें। | Stale: said "source of booking rules: the portal above" and lost the "book only on" instruction. |
| templates.cadenceDaysAhead | Booking window about {days} days ahead of the visit date. | भेंट तिथि से ... | दर्शन की तिथि से ... | "भेंट" mostly reads as gift/meeting; "दर्शन की तिथि" is the visit date here. |

## Kannada: Buttons, labels and temple names

| key or path | English | old (short) | new | why |
|---|---|---|---|---|
| kn.ts relBannerSoonReported | Reported at {time} IST · {left} left | {time} IST ಗೆ ವರದಿಯಾಗಿದೆ · … | ವರದಿಯಂತೆ {time} IST ಗೆ · {left} ಉಳಿದಿದೆ | Old said "a report was made at {time}"; English means the opening time per press reports is {time} |
| kn.ts relForReported | For {label} · reported {date} IST | … · ವರದಿಯಾಗಿದೆ {date} IST | … · ವರದಿಯಂತೆ {date} IST | Same misreading (date of report vs reported opening date) |
| kn.ts prefixReported | Reported (prefix before "{date} IST" on quota cards) | ವರದಿಯಾಗಿದೆ | ವರದಿಯಂತೆ | Used as "{prefix} {date} IST"; "ವರದಿಯಾಗಿದೆ {date}" reads as "was reported on {date}" |
| kn.ts trustConfirmed | Officially confirmed | ಖಚಿತಪಡಿಸಲಾಗಿದೆ | ಅಧಿಕೃತವಾಗಿ ಖಚಿತಪಡಿಸಲಾಗಿದೆ | "Officially" was dropped |
| kn.ts trustExpected | Expected, not confirmed | ನಿರೀಕ್ಷಿತ | ನಿರೀಕ್ಷಿತ, ಖಚಿತವಾಗಿಲ್ಲ | Hedge "not confirmed" was dropped (label also used as the date prefix on Expected quota cards, matching English) |
| kn.ts pushHeroTitle | … (24h & 15m before IST) | (IST ಗೆ 24h ಮತ್ತು 15m ಮೊದಲು) | (IST ತೆರೆಯುವಿಕೆಗೆ 24h ಮತ್ತು 15m ಮೊದಲು) | Literal "before IST" was meaningless; now "before the IST opening", same as pushActive |
| kn.ts pushNotSubscribed | Native browser push — zero login, zero WhatsApp fees, … | ನೇಟಿವ್ ಬ್ರೌಸರ್ ಪುಷ್ — ಶೂನ್ಯ ಲಾಗಿನ್, ಶೂನ್ಯ WhatsApp ಶುಲ್ಕಗಳು, … | ಬ್ರೌಸರ್‌ನದೇ ಪುಷ್ ಎಚ್ಚರಿಕೆ — ಲಾಗಿನ್ ಬೇಕಿಲ್ಲ, WhatsApp ಶುಲ್ಕವಿಲ್ಲ, … | Machine-literal "zero login" / transliterated "native" |
| kn.ts checkerKicker | Zero-broker safety tool | ಶೂನ್ಯ-ಮಧ್ಯವರ್ತಿ ಸುರಕ್ಷತಾ ಸಾಧನ | ಮಧ್ಯವರ್ತಿ-ರಹಿತ ಸುರಕ್ಷತಾ ಸಾಧನ | Literal "zero-broker"; natural form is "broker-free" |
| kn.ts timelineAria | Tirumala monthly 19th to 24th quota timeline | 19ನೇ ರಿಂದ 24ನೇ … | 19ರಿಂದ 24ರವರೆಗಿನ … | Ordinal "ನೇ" + "ರಿಂದ" is ungrammatical |
| kn.ts rhPracticeIntro | A pretend countdown, then … | ಒಂದು ನಕಲಿ ಎಣಿಕೆ, … | ಒಂದು ಅಣಕು ಕ್ಷಣಗಣನೆ, … | "ನಕಲಿ" means fake/counterfeit (the site's word for scam sites); "ಅಣಕು" = mock/pretend; "ಕ್ಷಣಗಣನೆ" = countdown |
| kn.ts rhPracticeCount | Pretend quota opens in {n}… | ನಕಲಿ ಕೋಟಾ … | ಅಣಕು ಕೋಟಾ … | Same as above |
| kn.ts whatToWearNote | Drawn from each temple's own written rule. … | … ನಿಯಮದಿಂದ ಚಿತ್ರಿಸಲಾಗಿದೆ. | … ನಿಯಮದಿಂದ ತೆಗೆದುಕೊಳ್ಳಲಾಗಿದೆ. | "ಚಿತ್ರಿಸಲಾಗಿದೆ" = painted/illustrated; English means "taken from" |
| kn.ts festAwait_painkuni | Painkuni Utsavam 2027 | ಪಂಗುನಿ ಉತ್ಸವ 2027 | ಪೈಂಕುನಿ ಉತ್ಸವ 2027 | Festival is at Padmanabhaswamy (Kerala): Malayalam "Painkuni", not Tamil month "Panguni"; also matches prose-kn.ts |
| kn.ts yatraFailed | … Try the print visit sheet instead. | … ಯಾತ್ರಾ ಹಾಳೆಯನ್ನು ಮುದ್ರಿಸಿ. | … ಯಾತ್ರಾ ಪತ್ರವನ್ನು ಮುದ್ರಿಸಿ. | Button is labelled "ಯಾತ್ರಾ ಪತ್ರ ಮುದ್ರಿಸಿ" (printVisitSheet); message now names the same thing |
| kn.ts pilMaxNote | Plans hold up to {n} temples. | ಯೋಜನೆಗಳು {n} ದೇವಾಲಯಗಳವರೆಗೆ ಹೊಂದಿರುತ್ತವೆ. | ಒಂದು ಯೋಜನೆಯಲ್ಲಿ {n} ದೇವಾಲಯಗಳವರೆಗೆ ಸೇರಿಸಬಹುದು. | Literal "plans possess up to"; now "you can add up to {n} temples in a plan" |
| names-kn.ts temples.somnath.place | Prabhas Patan, Gujarat | ಪ್ರಭಾಸ ಪಟಣ | ಪ್ರಭಾಸ ಪಾಟಣ | Patan is Pāṭaṇ (long ā) |
| names-kn.ts quotaTitles.ttd-senior | Senior Citizens / Differently Abled darshan | … / ವಿಭಿನ್ನ ಸಾಮರ್ಥ್ಯದವರ ದರ್ಶನ | … / ವಿಕಲಚೇತನರ ದರ್ಶನ | Calque; standard Kannada (incl. Karnataka govt usage) is ವಿಕಲಚೇತನ |
| names-kn.ts quotaDetails.ttd-senior | … differently abled and chronically ill devotees | ವಿಭಿನ್ನ ಸಾಮರ್ಥ್ಯದವರು | ವಿಕಲಚೇತನರು | Same |
| names-kn.ts quotaDetails.ttd-general-seva | No official page we could read gives this quota's reporting day and time | ಈ ಕೋಟಾದ ವರದಿ ಮಾಡುವ ದಿನ ಮತ್ತು ಸಮಯ | ಈ ಕೋಟಾದಲ್ಲಿ ಸೇವೆಗೆ ಹಾಜರಾಗಬೇಕಾದ ದಿನ ಮತ್ತು ಸಮಯ | "Reporting" here is volunteers reporting for duty; old read "the day a report is made" |
| names-kn.ts quotaDetails.omkareshwar-shighra | Paid quick darshan for a time slot you choose … | … ಸ್ಲಾಟ್‌ಗೆ ಪಾವತಿ ಶೀಘ್ರ ದರ್ಶನ. | … ಸ್ಲಾಟ್‌ಗೆ ಹಣ ಪಾವತಿಸಿ ಪಡೆಯುವ ಶೀಘ್ರ ದರ್ಶನ. | "ಪಾವತಿ ಶೀಘ್ರ ದರ್ಶನ" (payment quick darshan) is not a phrase |
| names-kn.ts quotaDetails.amarnath-registration | … as of 31 Dec 2026. | 31 Dec 2026 | 31 ಡಿಸೆಂಬರ್ 2026 | Latin "Dec" left untranslated (wrong script); digits unchanged |

## Kannada: Temple guide text

| key or path | English | old (short) | new | why |
|---|---|---|---|---|
| temples.tirumala.summary | Recent official notices used the 18th to 24th of the month | ತಿಂಗಳ 18 ರಿಂದ 24 ರವರೆಗೆ ಬಳಸಿದ್ದವು | ತಿಂಗಳ 18 ರಿಂದ 24 ರವರೆಗಿನ ದಿನಾಂಕಗಳನ್ನು ಬಳಸಿದ್ದವು | Verb had no object ("used until the 18th to 24th"); now "used the dates 18 to 24" |
| temples.tirumala.checklist[0] | ...before quota morning. | ಕೋಟಾ ಬೆಳಿಗ್ಗೆಗೆ ಮೊದಲು | ಕೋಟಾ ಬಿಡುಗಡೆಯ ದಿನದ ಬೆಳಿಗ್ಗೆಗಿಂತ ಮೊದಲು | Literal "quota morning" is meaningless in Kannada; now "before the morning of the quota release day" |
| temples.sabarimala.summary | Spot booking stopped on 25 Dec 2026 ... closed after Mandala Pooja on 27 Dec and reopened ... at 4 PM on 30 Dec | 25 Dec 2026 / 27 Dec / (30 Dec) | 25 ಡಿಸೆಂಬರ್ 2026 / 27 ಡಿಸೆಂಬರ್ / (30 ಡಿಸೆಂಬರ್) | Latin "Dec" mixed into Kannada while the same string writes ಜನವರಿ; digit order kept (test checks order) |
| temples.sabarimala.dressCode | The irumudi is carried for the holy climb. | ಪವಿತ್ರ ಏರಿಕೆಗಾಗಿ | ಪವಿತ್ರ ಬೆಟ್ಟ ಹತ್ತುವಾಗ | ಏರಿಕೆ means "increase/rise" (as in prices), not a climb |
| temples.sabarimala.lockerRules | Follow Pamba and Sannidhanam security. | ಪಂಬಾ | ಪಂಪಾ | Same place spelled ಪಂಪಾ in nearestAirport; made consistent with the usual Kannada form |
| temples.sabarimala.bookingNotes | ...stopped since 25 Dec 2026 by a Kerala High Court order | 25 Dec 2026 | 25 ಡಿಸೆಂಬರ್ 2026 | Mixed Latin month |
| temples.jagannath.darshanTimings | Darshan follows the temple niti, with ritual closures. | ದೇವಾಲಯದ ನೀತಿಯನ್ನು ಅನುಸರಿಸುತ್ತದೆ, ಆಚರಣೆ ಮುಚ್ಚುವಿಕೆಗಳೊಂದಿಗೆ | ದೇವಾಲಯದ ದೈನಂದಿನ ವಿಧಿಗಳ (ನೀತಿ) ಕ್ರಮವನ್ನು ಅನುಸರಿಸುತ್ತದೆ; ವಿಧಿಗಳ ಸಮಯದಲ್ಲಿ ದರ್ಶನ ಮುಚ್ಚಿರುತ್ತದೆ | In Kannada ನೀತಿ reads as "policy/morals"; Puri's niti is the ritual routine. Second half was a garbled fragment |
| temples.rameswaram.checklist[0] | the wells close before darshan does | ದರ್ಶನಕ್ಕಿಂತ ಮೊದಲೇ ಬಾವಿಗಳು ಮುಚ್ಚುತ್ತವೆ | ದರ್ಶನ ಮುಗಿಯುವ ಮೊದಲೇ ಬಾವಿಗಳು ಮುಚ್ಚುತ್ತವೆ | Old could be read as "wells close before darshan (begins)"; now "before darshan ends" |
| temples.meenakshi.darshanTimings | Festival days differ. | ಹಬ್ಬದ ದಿನಗಳಲ್ಲಿ ಬೇರೆ. | ಹಬ್ಬದ ದಿನಗಳಲ್ಲಿ ಸಮಯ ಬೇರೆಯಾಗಿರುತ್ತದೆ. | Fragment with no subject ("on festival days, other.") |
| temples.siddhivinayak.darshanTimings | On Tuesday darshan starts at 3:15 AM and the doors close at 11:30 PM. | 3:15 AM ಆರಂಭವಾಗಿ ಬಾಗಿಲುಗಳು 11:30 PM ಮುಚ್ಚುತ್ತವೆ | 3:15 AM ಗೆ ಆರಂಭವಾಗುತ್ತದೆ ಮತ್ತು ಬಾಗಿಲುಗಳು 11:30 PM ಗೆ ಮುಚ್ಚುತ್ತವೆ | Missing "at" markers made the times float |
| temples.siddhivinayak.checklist[0] | Avoid Tuesday if you need a short darshan. | ನಿಮಗೆ ಕಡಿಮೆ ದರ್ಶನ ಬೇಕಾದರೆ | ಬೇಗ ದರ್ಶನ ಮುಗಿಸಬೇಕಾದರೆ | ಕಡಿಮೆ ದರ್ಶನ = "less darshan"; meaning is a quick darshan / short wait |
| temples.kedarnath-badrinath.nearestRail | roads end at Gaurikund for Kedarnath and run all the way to Badrinath | ಕೇದಾರನಾಥಕ್ಕೆ ರಸ್ತೆಗಳು ಗೌರಿಕುಂಡದಲ್ಲಿ ಕೊನೆಗೊಳ್ಳುತ್ತವೆ ಮತ್ತು ಬದರಿನಾಥದವರೆಗೂ ಸಾಗುತ್ತವೆ | ಕೇದಾರನಾಥಕ್ಕೆ ರಸ್ತೆ ಗೌರಿಕುಂಡದಲ್ಲಿ ಕೊನೆಗೊಳ್ಳುತ್ತದೆ; ಬದರಿನಾಥಕ್ಕೆ ರಸ್ತೆ ದೇವಾಲಯದವರೆಗೂ ಸಾಗುತ್ತದೆ | Old said the Kedarnath roads both end at Gaurikund and run to Badrinath |
| temples.golden-temple.summary | On 31 Dec 2026 sgpcsarai.com said... | 31 Dec 2026 | 31 ಡಿಸೆಂಬರ್ 2026 | Mixed Latin month |
| temples.golden-temple.darshanTimings | In winter (18 Dec–17 Feb) ... open at about 3:00 AM and the Palki Sahib leave at about 9:45 PM for the night | (18 Dec–17 ಫೆಬ್ರವರಿ) ... 3:00 AM ತೆರೆಯುತ್ತವೆ ... ರಾತ್ರಿ ಸುಮಾರು 9:45 PM ಹೊರಡುತ್ತದೆ | (18 ಡಿಸೆಂಬರ್–17 ಫೆಬ್ರವರಿ) ... 3:00 AM ಗೆ ... ರಾತ್ರಿಗಾಗಿ ಸುಮಾರು 9:45 PM ಗೆ ಹೊರಡುತ್ತದೆ | One month Latin, the other Kannada; missing "at" markers; "for the night" was lost |
| temples.golden-temple.bookingNotes | On 31 Dec 2026 it said... | 31 Dec 2026 | 31 ಡಿಸೆಂಬರ್ 2026 | Mixed Latin month |
| temples.banke-bihari.summary | The temple lists festivals among its most crowded days. | ಹಬ್ಬಗಳನ್ನು ತನ್ನ ಅತಿ ಜನದಟ್ಟಣೆಯ ದಿನಗಳಲ್ಲಿ ಪಟ್ಟಿ ಮಾಡುತ್ತದೆ | ತನ್ನ ಅತಿ ಜನದಟ್ಟಣೆಯ ದಿನಗಳ ಪಟ್ಟಿಯಲ್ಲಿ ಹಬ್ಬಗಳನ್ನೂ ಸೇರಿಸುತ್ತದೆ | Old reads "lists festivals on its most crowded days" |
| temples.banke-bihari.crowdNotes | avoid 20 Dec–5 Jan | 20 Dec–5 ಜನವರಿ | 20 ಡಿಸೆಂಬರ್–5 ಜನವರಿ | Mixed Latin month |
| temples.omkareshwar.idProof | the Aadhaar or passport entered at booking | Aadhaar (Latin) | ಆಧಾರ್ | Latin word in Kannada text; rest of file uses ಆಧಾರ್ |
| temples.omkareshwar.summary | The paid Shighra Darshan (₹300) | ಪಾವತಿ ಶೀಘ್ರ ದರ್ಶನವನ್ನು | ಶುಲ್ಕದ ಶೀಘ್ರ ದರ್ಶನವನ್ನು | ಪಾವತಿ ("payment") used as an adjective; file elsewhere uses ಶುಲ್ಕದ |
| temples.omkareshwar.freeDarshan | Shighra Darshan is optional and paid. | ಐಚ್ಛಿಕ ಮತ್ತು ಪಾವತಿಯದು | ಐಚ್ಛಿಕ, ಅದಕ್ಕೆ ಶುಲ್ಕವಿದೆ | ಪಾವತಿಯದು is not natural Kannada |
| temples.amarnath.summary | as of 31 Dec 2026 | 31 Dec 2026 | 31 ಡಿಸೆಂಬರ್ 2026 | Mixed Latin month |
| temples.amarnath.bookingNotes | women more than six weeks pregnant may not | ಆರು ವಾರಕ್ಕಿಂತ ಹೆಚ್ಚು ಗರ್ಭಿಣಿಯರು | ಆರು ವಾರಕ್ಕಿಂತ ಹೆಚ್ಚಿನ ಗರ್ಭಾವಸ್ಥೆಯ ಮಹಿಳೆಯರು | Old can read as "more than six weeks, pregnant women" (ambiguous on what "more than" qualifies) |
| quotaSources["TTD booking portal notice, read on 27 Dec 2026"] | read on 27 Dec 2026 | 27 Dec 2026 | 27 ಡಿಸೆಂಬರ್ 2026 | Mixed Latin month |
| quotaSources["based on TTD’s portal notice for January 2027 homam tickets (25 Dec 2026, 10 AM)..."] | (25 Dec 2026, 10 AM) | 25 Dec 2026 | 25 ಡಿಸೆಂಬರ್ 2026 | Same string already says ಜನವರಿ 2027; made consistent |
| calendarNames["Sharad Navratri begins"] | Sharad Navratri begins | ಶರದ್ ನವರಾತ್ರಿ ಪ್ರಾರಂಭವಾಗುತ್ತದೆ | ಶರದ್ ನವರಾತ್ರಿ ಆರಂಭ | Calendar label, not a sentence; matches the ಆರಂಭ form used in festivalNames |
| templates.guideReviewed | Last checked {date}. Book only on the official portal above. | ...ಬುಕಿಂಗ್ ನಿಯಮಗಳ ಮೂಲ: ಮೇಲಿನ ಅಧಿಕೃತ ಪೋರ್ಟಲ್. | ಕೊನೆಯದಾಗಿ {date} ರಂದು ಪರಿಶೀಲಿಸಲಾಗಿದೆ. ಮೇಲಿನ ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಮಾತ್ರ ಬುಕ್ ಮಾಡಿ. | Stale: old said "source of booking rules: the official portal above" and dropped the "book only on" caution |
| templates.guideDescription | ...ID rules and the {portalLabel} ({domain}) — portalLabel is "official portal" or "listed site (not confirmed as official)" | ...ಮತ್ತು ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ({domain}) | ...ಮತ್ತು ಬುಕಿಂಗ್ ತಾಣ ({domain}) | The template has no portalLabel slot, so the old text called Khatu Shyam's unconfirmed site "official" in its meta description. Neutral "booking site" is true for every temple; the sentence still ends "book only on the official site" |

## Marathi: Buttons, labels and temple names

| key or path | English | old (short) | new | why |
|---|---|---|---|---|
| mr.trustConfirmed | Officially confirmed | खात्री झाली | अधिकृतपणे निश्चित | "Officially" was dropped; the badge must say the trust itself confirmed it |
| mr.trustExpected | Expected, not confirmed | अपेक्षित | अपेक्षित, निश्चित नाही | The "not confirmed" caution was missing |
| mr.pushHeroTitle | (24h & 15m before IST) | (IST च्या 24h आणि 15m आधी) | (IST उघडण्याच्या 24h आणि 15m आधी) | Old text read "24h before IST", which makes no sense; now "before the IST opening", same as pushActive |
| mr.pushHeroCoverage | 19th–24th monthly quotas | ...तारखेचे कोटा आणि | ...तारखेचे कोटे आणि | Plural agreement (कोटे, as everywhere else in the file) |
| mr.googleCalendar | Google Calendar | Google Calendar कॅलेंडर | Google कॅलेंडर | Said "calendar" twice; button label |
| mr.unverifiedBody | on unverified sites | अपडताळलेल्या साइटवर | पडताळणी न झालेल्या साइटवर | "अपडताळलेल्या" is a coined word that can be misread; this is a safety negation |
| mr.relBasisReported | This time was reported by the press, not announced by the trust | ...अहवालात दिली होती, ट्रस्टने जाहीर केली नव्हती | ...दिली आहे, ट्रस्टने जाहीर केलेली नाही | Past-perfect ("had not announced") hinted the trust may have announced it since; English means it is still not announced |
| mr.bkUpcoming | Coming up | येणाऱ्या | येणारी बुकिंग | Bare adjective fragment as a heading / aria-label; now a complete short heading |
| mr.ouIntro | We read them four times a day. | आम्ही ती ... वाचतो | आम्ही ही पाने ... वाचतो | "ती" pointed to the notices; English "them" = the official pages |
| mr.ouNote | We only quote the official page and link to it. | ...पानाचा उल्लेख करतो आणि त्याची लिंक देतो | ...पानातील मजकूर उद्धृत करतो आणि त्या पानाचा दुवा देतो | "उल्लेख" means mention, not quote (the point is "in the page's own words"); also "दुवा" to match the rest of the file |
| names-mr quotaTitles.ttd-kalyanam | Sahasra Deepalankara | सहस्र दीपलंकार | सहस्र दीपालंकार | Misspelt seva name (दीप + अलंकार = दीपालंकार) |
| names-mr quotaDetails.ttd-kalyanam | Sahasra Deepalankara Seva | सहस्र दीपलंकार सेवा | सहस्र दीपालंकार सेवा | Same spelling fix |
| names-mr quotaDetails.vaishno-heli | The Shrine Board’s notice for December 2026 said... | डिसेंबर 2026 च्या सूचनेत | डिसेंबर 2026 साठीच्या सूचनेत | Old wording reads as "the notice issued in December"; English means the notice covering December's quota (it opened on 1 October) |

## Marathi: Temple guide text

File: src/i18n/prose-mr.ts. 23 changed lines.

| key or path | English | old (short) | new | why |
|---|---|---|---|---|
| temples.tirumala.bookingNotes | Kalyanotsavam / Unjal / Sahasra Deepalankara | सहस्र दीपलंकार | सहस्र दीपालंकार | Seva name misspelt (दीप + अलंकार = दीपालंकार) |
| temples.kashi.summary | Mangala, Bhog and Shringar Aarti | मंगल, भोग आणि शृंगार आरती | मंगला, भोग आणि शृंगार आरती | Aarti name should match "मंगला आरती" used in every other Kashi line |
| temples.sabarimala.summary | Spot booking stopped on 25 Dec 2026 ... 27 Dec ... 30 Dec | 25 Dec 2026 / 27 Dec / 30 Dec; व्हर्च्युअल-Q | 25 डिसेंबर 2026 / 27 डिसेंबर / 30 डिसेंबर; व्हर्चुअल-Q | English month words left inside Marathi text; spelling made the same as the other Sabarimala lines |
| temples.sabarimala.nearestAirport | ...from Pamba | पंपेपासून | पंबापासून | Same place spelt पंबा in the other lines; पंपा reads as a different name |
| temples.jagannath.darshanTimings | Darshan follows the temple niti, with ritual closures | मंदिराच्या नीतीनुसार | मंदिराच्या नीती (दैनंदिन विधी क्रम) नुसार | Plain "नीती" means policy or ethics in Marathi; a short gloss says it is the ritual order |
| temples.siddhivinayak.checklist[0] | Avoid Tuesday if you need a short darshan. | तुम्हाला लहान दर्शन हवे असल्यास | कमी वेळात दर्शन हवे असल्यास | "लहान दर्शन" reads as "small darshan"; the meaning is a quick visit |
| temples.kedarnath-badrinath.bookingNotes | from unverified agents | अपडताळलेल्या एजंटकडून | पडताळणी न झालेल्या एजंटकडून | "अपडताळलेल्या" is not a normal Marathi word |
| temples.golden-temple.darshanTimings | In winter (18 Dec–17 Feb) | 18 Dec–17 फेब्रुवारी | 18 डिसेंबर–17 फेब्रुवारी | Mixed English/Marathi month names in one range |
| temples.golden-temple.bookingNotes | On 31 Dec 2026 it said... | 31 Dec 2026 | 31 डिसेंबर 2026 | English month word inside Marathi text |
| temples.omkareshwar.idProof | the Aadhaar or passport | Aadhaar | आधार | Latin word; the file uses आधार everywhere else |
| temples.omkareshwar.crowdNotes | MP Tourism says Sawan (July to August) | सावनमध्ये | श्रावणात | "सावन" is the Hindi name of the month; Marathi is श्रावण |
| quotaSources["TTD booking portal notice, read on 27 Dec 2026"] | read on 27 Dec 2026 | 27 Dec 2026 | 27 डिसेंबर 2026 | English month word inside Marathi text |
| quotaSources["based on TTD’s portal notice for January 2027 homam tickets ..."] | (25 Dec 2026, 10 AM) | 25 Dec 2026 | 25 डिसेंबर 2026 | English month word inside Marathi text (10 AM kept, as in the rest of the file) |
| calendarNames["Makar Sankranti / Pongal"] | Makar Sankranti / Pongal | मकर संक्रांति | मकर संक्रांत | संक्रांति is the Hindi spelling; Marathi uses मकर संक्रांत |
| calendarNames["Devuthani Ekadashi"] | Devuthani Ekadashi | देवउठनी एकादशी | प्रबोधिनी (देवउठनी) एकादशी | देवउठनी is the Hindi name; Marathi calendars call this day प्रबोधिनी (कार्तिकी) एकादशी. The Hindi name is kept in brackets so it still matches the English |
| crowdReasons["Saturday weekend rush"] | Saturday weekend rush | शनिवारच्या आठवड्याच्या शेवटची गर्दी | शनिवार: आठवडाअखेरची गर्दी | Word-for-word calque; आठवडाअखेर is the normal Marathi word for weekend, and the label is shorter |
| crowdReasons["Sunday weekend rush"] | Sunday weekend rush | रविवारच्या आठवड्याच्या शेवटची गर्दी | रविवार: आठवडाअखेरची गर्दी | Same as above |
| templates.guideDescription | ...ID rules and the {official portal / listed site (not confirmed as official)} ({domain}) | ...आणि अधिकृत पोर्टल ({domain}) | ...आणि यादीतील साइट ({domain}) | The English says "listed site (not confirmed as official)" for Khatu Shyam, but the Marathi template called every domain the "official portal". A neutral "listed site" is true for both cases. "फक्त अधिकृत साइटवर बुक करा" is kept |
| templates.guideReviewed | Last checked {date}. Book only on the official portal above. | ...बुकिंग नियमांचा स्रोत: वरील अधिकृत पोर्टल. | शेवटची तपासणी {date} रोजी झाली. फक्त वरील अधिकृत पोर्टलवर बुक करा. | Out of date: the second sentence said "source of booking rules" instead of "book only on" |
| templates.statusCheck | no dated release we can confirm | ...प्रसिद्धी नाही ज्याची आम्ही खात्री देऊ शकतो | आम्ही खात्री देऊ शकू अशी तारीख असलेली कोणतीही प्रसिद्धी नाही | Grammar: ज्याची doesn't agree with प्रसिद्धी (which is feminine), and the clause order followed the English |
| templates.statusPassed | This reported window has passed. | ही अहवालानुसार मुदत संपली आहे. | अहवालात दिलेली ही मुदत संपली आहे. | The old line could read as "reports say the window has passed"; the English means the window that was reported is over |
| templates.cadenceMonthly | about {months} month(s) ahead | {months} महिना(ने) | {months} महिना/महिने | "महिना(ने)" is not a Marathi plural (the plural is महिने); {months} can be 1 or 3 |
| templates.cadenceMonthStart | about {months} month(s) ahead | {months} महिना(ने) | {months} महिना/महिने | Same as above |

## Bengali: Buttons, labels and temple names

| key or path | English | old (short) | new | why |
|---|---|---|---|---|
| bn.guideChecked | Official pages last read on {date}. | সরকারি পাতাগুলি… | অফিসিয়াল পাতাগুলি… | সরকারি = "government"; temple-trust pages are not government pages |
| bn.sourcesTitle | Where this comes from (official pages first): | …(সরকারি পাতা আগে) | …(অফিসিয়াল পাতা আগে) | same: "official" was rendered as "government" |
| bn.checkedOld | …confirm on the official site before you go. | …সরকারি সাইটে… | …অফিসিয়াল সাইটে… | same |
| bn.ccNoDated | …Check each official portal. | প্রতিটি সরকারি পোর্টাল… | প্রতিটি অফিসিয়াল পোর্টাল… | same |
| bn.festRushAlert | {name}, {dates}. Expect long queues: leave extra time and book early, only on the official portal. | …লম্বা লাইন থাকবে… শুধু সরকারি পোর্টালে… | {name}, {dates}। লম্বা লাইনের সম্ভাবনা: বাড়তি সময় রাখুন এবং আগে থেকে বুক করুন, শুধু অফিসিয়াল পোর্টালে। | "government" for "official"; "will be" stated as certain; Latin full stop to danda |
| bn.trustConfirmed | Officially confirmed | নিশ্চিত | অফিসিয়ালভাবে নিশ্চিত | "officially" dropped |
| bn.trustExpected | Expected, not confirmed | প্রত্যাশিত | প্রত্যাশিত, নিশ্চিত নয় | the "not confirmed" caution was missing |
| bn.dailyCheck | Daily check | প্রতিদিন পরীক্ষা | প্রতিদিন দেখুন | পরীক্ষা reads as "test/exam"; label tells the user to check daily |
| bn.within48 | Within 48h | 48h-এর মধ্যে | 48 ঘণ্টার মধ্যে | Latin "h" unreadable to Bengali users |
| bn.pushHeroTitle | …(24h & 15m before IST) | (IST-র 24h ও 15m আগে) | (IST-তে খোলার 24 ঘণ্টা ও 15 মিনিট আগে) | Latin h/m; "IST-র আগে" was nonsensical |
| bn.pushActive | …24h & 15m before IST opening. | IST খোলার 24h ও 15m আগে | IST-তে খোলার 24 ঘণ্টা ও 15 মিনিট আগে | Latin h/m |
| bn.pushNotSubscribed | Native browser push — zero login, zero WhatsApp fees… | নেটিভ ব্রাউজার পুশ — শূন্য লগইন, শূন্য WhatsApp ফি… | ব্রাউজারের নিজস্ব পুশ — লগইন লাগে না, WhatsApp-এর কোনো ফি নেই… | literal "zero login" makes no sense in Bengali |
| bn.checkerKicker | Zero-broker safety tool | শূন্য-দালাল নিরাপত্তা সরঞ্জাম | দালালমুক্ত নিরাপত্তা সরঞ্জাম | literal "zero-broker" |
| bn.linkCopied | Link copied | লিঙ্ক নকল হয়েছে | লিঙ্ক কপি হয়েছে | নকল also means "fake"; on a fake-site-check page "link is fake" is a dangerous misreading. bk* keys already use কপি |
| bn.pilShareCopied | Link copied. | লিঙ্ক নকল হয়েছে। | লিঙ্ক কপি হয়েছে। | same |
| bn.copied | ✓ Copied! | ✓ নকল হয়েছে! | ✓ কপি হয়েছে! | same |
| bn.shareCopyLink | Share / copy link | …লিঙ্ক নকল করুন | …লিঙ্ক কপি করুন | same |
| bn.feedCopy | Copy calendar link | …লিঙ্ক নকল করুন | …লিঙ্ক কপি করুন | same |
| bn.pilShareError | Could not share. Copy the address bar instead. | …পরিবর্তে অ্যাড্রেস বার নকল করুন। | …তার বদলে অ্যাড্রেস বারের ঠিকানাটি কপি করুন। | same; "copy the address bar" literal |
| bn.rhPracticeIntro | A pretend countdown, … | একটি নকল কাউন্টডাউন | একটি মহড়ার কাউন্টডাউন | নকল = fake; this is a practice (মহড়া, matches rhTitle) |
| bn.rhPracticeCount | Pretend quota opens in {n}… | নকল কোটা {n}-এ খুলছে… | মহড়ার কোটা {n}-এ খুলছে… | "fake quota" misreading |
| bn.whatToWearNote | Drawn from each temple's own written rule… | …নিয়ম থেকে আঁকা। | …নিয়ম থেকে নেওয়া। | আঁকা = drawn as in a picture; English means "taken from" |
| bn.ccIntro | …in a sensible order… | সঠিক ক্রমে | সুবিধাজনক ক্রমে | সঠিক = "correct", overclaims |
| bn.yatraPreviewAlt | Yatra card for {name} on {date} | …{name} যাত্রা কার্ড | …{name}-এর যাত্রা কার্ড | missing genitive, ungrammatical |
| bn.festAwait_painkuni | Painkuni Utsavam 2027 | পাঙ্গুনি উৎসবম 2027 | পৈঙ্কুনি উৎসবম 2027 | Padmanabhaswamy's festival is "Painkuni" (Malayalam form used in the English and the temple guide), not the Tamil month spelling |
| bn.ouNote | …and link to it… | লিংক | লিঙ্ক | spelling made consistent with every other key |
| names-bn quotaTitles.ttd-senior | Senior Citizens / Differently Abled darshan | ভিন্নভাবে সক্ষমদের | বিশেষভাবে সক্ষমদের | বিশেষভাবে সক্ষম is the standard Bengali term |
| names-bn quotaDetails.ttd-senior | …differently abled… | ভিন্নভাবে সক্ষম | বিশেষভাবে সক্ষম | same |
| names-bn quotaDetails.amarnath-registration | …as of 31 Dec 2026. | 31 Dec 2026 | 31 ডিসেম্বর 2026 | English month abbreviation left in Bengali text |
| names-bn quotaDetails.omkareshwar-shighra | Paid quick darshan… | টাকার শীঘ্র দর্শন | টাকা দিয়ে শীঘ্র দর্শন | "টাকার" (of money) is ungrammatical for "paid" |

## Bengali: Temple guide text

| key or path | English | old (short) | new | why |
|---|---|---|---|---|
| temples.vaishno-devi.dressCode | Carry a warm layer. | গরমের একটি স্তর সঙ্গে রাখুন | একটি গরম জামা সঙ্গে রাখুন | "গরমের স্তর" reads as "a layer for the heat/summer"; literal and misleading |
| temples.sabarimala.summary | Spot booking stopped on 25 Dec 2026 ... 27 Dec ... 30 Dec ... Makaravilakku ... Confirm on the official portal. | 25 Dec / 27 Dec / 30 Dec; মকরবিলাক্কু; সরকারি পোর্টালে | 25/27/30 ডিসেম্বর; মকরবিলক্কু; অফিসিয়াল পোর্টালে | Latin month abbreviations mixed into Bengali; spelling inconsistent with every other line (মকরবিলক্কু); "official" was rendered as "government" |
| temples.sabarimala.bookingNotes | since 25 Dec 2026 by a Kerala High Court order | 25 Dec 2026 | 25 ডিসেম্বর 2026 | Latin month in Bengali text |
| temples.shirdi.darshanTimings | Confirm today's timetable on the official site. | সরকারি সাইটে | অফিসিয়াল সাইটে | Sansthan site is not a government site; "সরকারি" changed the meaning |
| temples.jagannath.darshanTimings | Darshan follows the temple niti, with ritual closures. | দর্শন মন্দিরের নীতি মেনে চলে, আচারের জন্য বন্ধসহ | দর্শন মন্দিরের নীতি (দৈনিক আচার-অনুষ্ঠান) অনুযায়ী চলে; আচারের সময় মাঝে মাঝে বন্ধ থাকে | In Bengali "নীতি" means policy; gloss added so it reads as the Odia ritual sense; "বন্ধসহ" fragment was garbled |
| temples.guruvayur.dressCode | Men wear a plain white or cream dhoti | সাদা বা ক্রিম রঙের ধুতি | নকশাহীন সাদা বা ক্রিম রঙের ধুতি | "plain" was dropped (the checklist line already had নকশাহীন) |
| temples.siddhivinayak.checklist[0] | Avoid Tuesday if you need a short darshan. | ছোট দর্শন দরকার হলে | অল্প সময়ে দর্শন সারতে চাইলে | "ছোট দর্শন" is literal and reads like a type of darshan |
| temples.kedarnath-badrinath.checklist[1] | Check weather and road status the same morning. | একই সকালে ... দেখুন | যাত্রার দিন সকালেই ... দেখে নিন | "একই সকালে" (same morning as what?) was machine-literal |
| temples.golden-temple.summary | On 31 Dec 2026 sgpcsarai.com said | 31 Dec 2026 | 31 ডিসেম্বর 2026 | Latin month in Bengali text |
| temples.golden-temple.darshanTimings | In winter (18 Dec–17 Feb) | 18 Dec–17 ফেব্রুয়ারি | 18 ডিসেম্বর–17 ফেব্রুয়ারি | Mixed Latin/Bengali month names in one range |
| temples.golden-temple.bookingNotes | On 31 Dec 2026 it said | 31 Dec 2026 | 31 ডিসেম্বর 2026 | Latin month in Bengali text |
| temples.dwarka.darshanTimings | Morning session from about 6:30 AM to 1:00 PM and evening from about 5:00 PM to 9:30 PM. | সকালের অধিবেশন ... সন্ধ্যার অধিবেশন | সকালে দর্শন ... সন্ধ্যায় | "অধিবেশন" means a meeting/assembly session; literal |
| temples.omkareshwar.idProof | the Aadhaar or passport entered at booking | Aadhaar | আধার | Latin word left in Bengali text (every other line uses আধার) |
| temples.omkareshwar.summary | The paid Shighra Darshan (₹300) | টাকার শীঘ্র দর্শন | সশুল্ক শীঘ্র দর্শন | "টাকার" is colloquial/odd; aligned with "সশুল্ক" used for "paid" everywhere else |
| temples.omkareshwar.freeDarshan | Shighra Darshan is optional and paid. | ঐচ্ছিক ও টাকার | ঐচ্ছিক ও সশুল্ক | same as above |
| temples.amarnath.summary | as of 31 Dec 2026 | 31 Dec 2026 | 31 ডিসেম্বর 2026 | Latin month in Bengali text |
| quotaSources["TTD booking portal notice, read on 27 Dec 2026"] | read on 27 Dec 2026 | 27 Dec 2026 | 27 ডিসেম্বর 2026 | Latin month in Bengali text |
| quotaSources["based on TTD's portal notice for January 2027 homam tickets (25 Dec 2026, 10 AM)..."] | (25 Dec 2026, 10 AM) | 25 Dec 2026 | 25 ডিসেম্বর 2026 | Latin month in Bengali text |
| templates.guideReviewed | Last checked {date}. Book only on the official portal above. | নিয়ম শেষবার {date} তারিখে পর্যালোচনা করা হয়েছে। বুকিং নিয়মের সূত্র: ওপরের অফিসিয়াল পোর্টাল। | শেষবার যাচাই করা হয়েছে: {date}। শুধুমাত্র ওপরের অফিসিয়াল পোর্টালে বুক করুন। | Stale: the English now says "Book only on the official portal above"; the Bengali said "source of booking rules: the portal above" and lost the "book only" warning |
| templates.statusExpectedFixed | Expected — reported/pattern date, not yet an official announcement. | প্রতিবেদিত/ধরনের তারিখ | সংবাদে প্রকাশিত বা আগের ধারা থেকে অনুমান করা তারিখ | "ধরনের তারিখ" ("date of type") was nonsense |
| templates.cadenceMonthly | Pattern from recent notices: ... | সাম্প্রতিক বিজ্ঞপ্তির ধরন: | সাম্প্রতিক বিজ্ঞপ্তি থেকে দেখা ধারা: | "বিজ্ঞপ্তির ধরন" reads as "type of notice", not "pattern seen in notices" |
| templates.cadenceMonthStart | Pattern from recent notices: ... | সাম্প্রতিক বিজ্ঞপ্তির ধরন: | সাম্প্রতিক বিজ্ঞপ্তি থেকে দেখা ধারা: | same |
| templates.cadenceDaily | Daily pattern: check around {time} for {label}. | প্রতিদিনের ধরন: | প্রতিদিনের ধারা: | same |
| templates.cadenceCheck | No confirmed release day or time is published here, on purpose | ... প্রকাশের দিন বা সময় প্রকাশ করা হয়নি | ... প্রকাশের দিন বা সময় দেওয়া হয়নি | "প্রকাশ" used twice for both "release" and "publish" made the sentence confusing |
| templates.icsCheckDescription | daily check reminder for {label} | প্রতিদিন পরীক্ষার রিমাইন্ডার | প্রতিদিন যাচাইয়ের রিমাইন্ডার | "পরীক্ষা" can read as "exam/test" |
| templates.gcalCheck | Daily official-site check for {label} | প্রতিদিন অফিসিয়াল-সাইট পরীক্ষা | প্রতিদিন অফিসিয়াল সাইট যাচাই | literal hyphen compound; same "পরীক্ষা" issue |

