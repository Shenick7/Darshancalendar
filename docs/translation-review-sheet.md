# DarshanSlot translation review sheet

These lines were written by AI and checked only by AI, not by a native speaker. Please hand each language's section to someone who reads it natively. For each row, they can mark it OK or write the better wording. Nothing on the site says the text has been native-checked.

How to read a row: "key or path" is where the text lives in the code, "English" is what it must mean, "current translation" is what the site shows now, and "what to check" is the question for the reviewer.

## Points that affect every language
- **Guide page description:** this line used to call every temple's site the "official portal", including Khatu Shyam, whose site is not confirmed as official. All six languages now say "listed site" there, and still end with "book only on the official site". A reviewer can check that the new phrase reads naturally.
- **Spellings used two ways:** some names are spelled differently in different parts of the site, such as Badrinath in Hindi and Marathi, and Guruvayur and Makaravilakku in Bengali. A reviewer can pick one spelling for each.
- **Official seva names:** where we could not confirm a temple trust's own spelling in that language (for example TTD's Arjitha, Kalyanotsavam and Sahasra Deepalankara in Telugu, Tamil and Kannada), we kept the existing form and listed it here.

## Tamil (46 lines)

### Buttons, labels and temple names

| key or path | English | current translation | what to check |
|---|---|---|---|
| names-ta.ts temples.khatu-shyam (short, name, place) | Khatu Shyam Ji / Khatu | காட்டு ஷ்யாம் ஜி / காட்டு | "காட்டு" is an ordinary Tamil word ("of the forest" or "show"). Check which spelling Tamil readers expect: காட்டு, காட்டூ, கட்டு or something else |
| ta.ts festAwait_khatuPhalgunMela | Phalgun Lakkhi Mela 2027 | பால்குன் லக்கி மேளா 2027 | "லக்கி" reads like the English word "lucky". Is there a better spelling for "Lakkhi"? |
| names-ta.ts temples.banke-bihari (name, place) | Vrindavan | விருந்தாவனம் | Tamil readers usually write பிருந்தாவனம். Check which form to use |
| names-ta.ts temples.vaishno-devi, kamakhya | Mata Vaishno Devi / Maa Kamakhya | தாய் வைஷ்ணோ தேவி / தாய் காமாக்யா | Would "மாதா" or "அன்னை" be more natural than "தாய்"? |
| names-ta.ts temples.ayodhya.short | Ayodhya Ram Mandir | அயோத்தி ராம் மந்திர் | Is "அயோத்தி ராமர் கோயில்" more natural for Tamil readers? |
| ta.ts festAwait_tirumalaBrahmotsavam | Salakatla Brahmotsavam 2027 | சாலகட்ல பிரம்மோற்சவம் 2027 | Check TTD's Tamil spelling, which may be "சாலக்கட்ல" or "வருடாந்திர பிரம்மோற்சவம்" |
| ta.ts timelineStop22 | Kalyanam & Virtual | கல்யாணம் மற்றும் விர்ச்சுவல் | கல்யாணம் alone can read as "wedding". Should it be கல்யாணோற்சவம் (the form used in quotaTitles)? And is "விர்ச்சுவல்" alone (for Virtual seva) clear? |
| ta.ts timelineStop19 / quotaTitles.ttd-arjitha | Arjitha e-Dip / Electronic Dip | அர்ஜித மின்-குலுக்கல் / மின்னணு குலுக்கல் | Check the term TTD uses in Tamil for its lucky dip (குலுக்கல் vs எலக்ட்ரானிக் டிப்) |
| ta.ts timelineStop24 | ₹300 SED & Rooms | ₹300 சிறப்பு நுழைவு மற்றும் அறைகள் | The word தரிசனம் is missing (SED = Special Entry Darshan). Is it clear without it in a short timeline label? |
| ta.ts trustReported, calStatusReported, relBasisReported, relClockReported, relBannerOpenReported | Reported / Reported by press | அறிக்கையிடப்பட்டது / பத்திரிகைகளால் அறிக்கையிடப்பட்டது | This is a literal form. The prefix and date lines now say "செய்திகளின்படி". Should the badge also say "செய்திகளின்படி" or "செய்திகளில் வெளியானது"? |
| ta.ts prefixOpens (before a date) | Opens {date} | திறக்கிறது {date} IST | The verb comes before the date, which is unusual Tamil word order. It works as a compact label. Confirm it reads OK |
| ta.ts footerDisclaimer | ...recent official notices or reports... | ...அதிகாரப்பூர்வ அறிவிப்புகள் அல்லது அறிக்கைகளை... | "reports" here means press reports. அறிக்கைகள் can mean official statements. Should it be "செய்திகள்"? |
| ta.ts stTabVisit | Visit | பயணம் | The tab holds timings, dress code and similar details for visiting. Is "வருகை" a better fit than "பயணம்" (journey)? |
| ta.ts festFilterLabel | Show festivals at | திருவிழாக்களைக் காட்டும் கோயில் | Label before a temple picker. It can read as "the temple that shows festivals". Is "எந்தக் கோயிலின் திருவிழாக்கள்" better? |
| ta.ts trustAwaiting | Announcement pending | அதிகாரப்பூர்வ அறிவிப்புக்காகக் காத்திருக்கிறது | The meaning is right but it is long for a badge. Is "அறிவிப்பு நிலுவையில்" acceptable? |
| ta.ts googleCalendar | Google Calendar | Google Calendar நாட்காட்டி | The Tamil word repeats "Calendar". It was probably added to pass the native-script test. Is it acceptable? |
| ta.ts mediaCreditsLink | Photo and sound credits | படம் மற்றும் ஒலி நன்றி | Is "நன்றி" ("thanks") the right word for "credits", or would "படம் மற்றும் ஒலி உரிமைக் குறிப்புகள்" or similar be clearer? |
| ta.ts pushHeroCoverage / pushTempleNotCovered / fcSeniorQuota | quota | ஒதுக்கீடு | The rest of the file uses "கோட்டா". Pick one term and use it throughout |
| ta.ts jnTitle vs colKicker area | journal | குறிப்பேடு | The journal is now consistently "குறிப்பேடு". Confirm this is the best word (alternative: நாட்குறிப்பு) |
| names-ta.ts quotaTitles.padmanabha-vazhipadu, guruvayur-vazhipadu | Vazhipadu | வழிபாடு | In Kerala usage "vazhipadu" means offerings, while Tamil வழிபாடு means worship. Is it misleading here? |
| ta.ts calUpcoming | Upcoming (view tab) | வரவிருக்கிறது | As a tab name, would the noun form "வரவிருப்பவை" (used in bkUpcoming) fit better? |
| ta.ts rhPracticeCount | Pretend quota opens in {n}… | பாவனைக் கோட்டா {n}-இல் திறக்கிறது… | {n} is a countdown in seconds. Is "{n}-இல்" clear, or should it say "{n} வினாடிகளில்"? |
| names-ta.ts temples.dwarka (name, place) | Dwarka | துவாரகை | This is the traditional Tamil form. Some readers may expect துவாரகா. Check which form readers expect |
| ta.ts credit / footerReviewed | A Shenick Jain Product | ஷெனிக் ஜெயினின் ஒரு தயாரிப்பு | The owner wants this line to read "A Shenick Jain Product". Confirm the Tamil rendering is acceptable, or whether it should stay in English |

### Temple guide text

| key or path | English | current translation | what to check |
|---|---|---|---|
| names-ta.ts quota titles (not my file), e.g. omkareshwar-shighra | Shighra Darshan (₹300) slots | சீக்ர தரிசனம் (₹300) நேர இடங்கள் | I changed "நேர இடம்" to "நேர ஒதுக்கீடு" for "time slot" in prose-ta; names-ta still has நேர இடங்கள் (2 places). Pick one term site-wide |
| temples.khatu-shyam.nearestRail / checklist[2] | cab or jeep to Khatu / No train reaches Khatu | காட்டுவுக்கு ... | "காட்டு" (from names-ta) also reads as "forest's / show". Is காட்டூ or கட்டு ஷ்யாம் the usual Tamil spelling? Kept to match names-ta |
| temples.kamakhya.* | the Devalaya | கோயில் நிர்வாகம் (தேவாலயா once, in officialNote) | I changed this because தேவாலயம் usually means a church in Tamil. Is "கோயில் நிர்வாகம்" right, or should the board's name be kept in another form? |
| festivalNames / site-wide "window" | Rath Yatra window; Peak festival windows; release windows | ரத யாத்திரைச் சாளரம்; உச்சத் திருவிழாச் சாளரங்கள்; வெளியீட்டுச் சாளரங்கள் | Using "சாளரம்" for a time window is a calque. Would "காலம்" be more natural? Used in many places, so I left it |
| calendarNames["Sankashti Chaturthi"]; siddhivinayak.* | Sankashti Chaturthi | சங்கஷ்டி சதுர்த்தி | In Tamil Nadu it is usually சங்கடஹர சதுர்த்தி. Should the calendar label use that? (Siddhivinayak lines use the Marathi form on purpose) |
| festivalNames["Holi Vrindavan"], ["Janmashtami Vrindavan"] | Vrindavan | விருந்தாவனம் | Is பிருந்தாவனம் the more familiar Tamil form? |
| temples.padmanabhaswamy.crowdNotes | Painkuni (March-April) and Alpashi (October-November) | பைங்குனி ... அல்பசி | These are the Malayalam month names, as the temple uses them. Keep them, or use the Tamil பங்குனி / ஐப்பசி? |
| temples.padmanabhaswamy.nearestRail | Thiruvananthapuram Central (TVC) | திருவனந்தபுரம் மத்தியம் | Is the usual Tamil form திருவனந்தபுரம் சென்ட்ரல் or திருவனந்தபுரம் மத்திய? "மத்தியம்" sounds odd |
| temples.srisailam.nearestRail | Markapur Road (MRK) | மார்க்காபூர் சாலை | Station names usually keep "ரோடு" (e.g. மார்க்காபூர் ரோடு). Is "சாலை" OK? |
| temples.jagannath.freeDarshan | needs the Paramanika fee | பாரமாணிக கட்டணம் | Check the spelling of Odia "Paramanika/Parimanika" in Tamil |
| temples.vaishno-devi.* | Shrine Board | திருத்தல வாரியம் (officialNote, cl0) vs ஆலய வாரியம் (others) | Two terms used for the same board. Make them one? |
| temples.padmanabhaswamy / guruvayur (vazhipadu) | Check spst.in for vazhipadu | வழிபாட்டு நடைமுறைகளுக்கு / வழிபாட்டிற்கு | Malayalam "vazhipadu" means a paid offering. Tamil வழிபாடு means worship in general, so a reader may miss that this is a booking. Would "காணிக்கை / வழிபாட்டுச் சேவை" read better? |
| temples.kashi.summary | Mangala, Bhog and Shringar Aarti | மங்களம், போகம் மற்றும் சிருங்கார ஆரத்தி | "மங்கள, போக மற்றும் சிருங்கார ஆரத்திகள்" may read more naturally |
| temples.kashi.crowdNotes; somnath.crowdNotes; calendarNames["Kartik Purnima"] | Kartik month / Kartik Purnima | கார்த்திகை மாதம் / கார்த்திகை பூர்ணிமா | The north Indian Kartik month is not the same span as Tamil கார்த்திகை. Is the Tamil name OK, or should it be கார்த்திக் மாதம்? (mahakal already uses கார்த்திக் மேளா) |
| templates.shareNext | Next: {title} for {label} ({verb} {when} IST, {countdown}). | அடுத்தது: {label}-க்காக {title} ({verb} {when} IST, {countdown}). | The verb (சரிபார்க்கவும் / எதிர்பார்க்கப்படுகிறது) comes before the time, which is English word order. Would "({when} IST {verb}, ...)" read better? |
| templates.icsPrefixReported / icsReportedDescription | Reported: / Reported by the press | அறிக்கையிடப்பட்டது: / பத்திரிகைகளால் அறிக்கையிடப்பட்டது | Formal and a bit literal. Would "செய்தி:" / "செய்திகளில் வெளியானது" be clearer? |
| templates.statusPassed / statusExpectedFixed / cadenceFixed | reported | தெரிவிக்கப்பட்ட (my change from அறிவிக்கப்பட்ட) | Check that தெரிவிக்கப்பட்ட reads as "reported, not official" and not "announced" |
| templates.cadenceDaily | check around {time} | {time} அளவில் சரிபார்க்கவும் | Is "{time} வாக்கில்" more natural? |
| templates.guideIndexBody | used for both the meta description and the page line | matches the page line ("Rules last reviewed {date}") | The English meta description is different ("Independent; no agents, no ticket sales") but the same key serves both. Fine for a reader; only noted |
| quotaSources["reported by Kerala Kaumudi on 22 Dec 2026; ..."] | (no longer in temples.ts) | 22 டிசம்பர் 2026 அன்று கேரள கௌமுதி அறிவித்தது | This key is left over and is not used now (the news source was removed). I left it alone; remove it if the tests allow |
| temples.golden-temple.dressCode | scarf or rumal | துணி அல்லது ருமாலால் (my change from தாவணி) | Is "துணி" enough, or is துப்பட்டா the usual word here? |
| temples.tirumala.dressCode | half-saree | அரைப் புடவை | Tamil readers usually say தாவணி / பாவாடை-தாவணி. Use which one? |

## Telugu (58 lines)

### Buttons, labels and temple names

| key or path | English | current translation | what to check |
|---|---|---|---|
| names-te quotaTitles.ttd-arjitha, quotaDetails.ttd-kalyanam, te.timelineStop19 | Arjitha (Seva / Brahmotsavam) | అర్జిత | TTD's own Telugu pages: is it "అర్జిత" or "ఆర్జిత"? prose-te.ts uses both. A Telugu news site (Zee Telugu) uses అర్జిత; not checked on a TTD page. Make all files match TTD |
| names-te quotaTitles.ttd-kalyanam, quotaDetails.ttd-kalyanam | Sahasra Deepalankara (Seva) | సహస్ర దీపాలంకరణ | the English and Zee Telugu use "దీపాలంకార సేవ"; confirm TTD's Telugu name |
| te.timelineStop19 | Arjitha e-Dip | అర్జిత ఈ-డిప్ | does "ఈ-డిప్" read naturally, or should it be "ఎలక్ట్రానిక్ డిప్" (as in quotaTitles)? |
| names-te quotaDetails.ttd-arjitha | winners had to pay by noon on the 23rd | గెలిచినవారు… | TTD's Telugu notices may say "ఎంపికైన భక్తులు" (selected devotees) rather than "winners" |
| names-te temples.ayodhya | Ayodhya Ram Mandir / Shri Ram Janmabhoomi / Shri Ram Lalla | అయోధ్య రామ్ మందిర్ / శ్రీ రామ్ జన్మభూమి / శ్రీ రామ్ లల్లా | Hindi-style forms; Telugu usage is often "అయోధ్య రామ మందిరం", "శ్రీ రామ జన్మభూమి", "బాల రాముడు". Decide which a Telugu reader expects |
| names-te temples.golden-temple | Golden Temple | బంగారు దేవాలయం | "స్వర్ణ దేవాలయం" is the more common Telugu name; check |
| names-te temples.kashi | Kashi Vishwanath | కాశీ విశ్వనాథ్ | Telugu readers often say "కాశీ విశ్వనాథుడు / విశ్వేశ్వర"; keep or change? |
| names-te temples.vaishno-devi.place / amarnath.place | Jammu and Kashmir | జమ్మూ మరియు కాశ్మీర్ / జమ్మూ కశ్మీర్ | two spellings in one file; pick one |
| te.bookDaily, relBannerSoon*, relForConfirmed, bookOpened… | at {time} IST | "{time} ISTన" | "న" is normally used with dates; with times "{time} ISTకి" may be more natural (todayClosedLater already uses "కి"). Decide one form |
| te.googleCalendar | Google Calendar | Google Calendar క్యాలెండర్ | redundant "Calendar క్యాలెండర్" (likely added for the native-script test); acceptable as a label? |
| te.pushSubscribed / pushSubscribedOne / feedKicker | Subscribed / Subscribe once | చందా పొందారు / చందా పొందండి | "చందా" suggests a paid subscription; would "నమోదు అయ్యారు" or "సబ్‌స్క్రైబ్" read better? |
| te.pushIosTip | tap Share → Add to Home Screen | పంచుకోండి → హోమ్ స్క్రీన్‌కు జోడించండి | should match the labels a Telugu-language iPhone actually shows |
| te.tripKicker | Reverse planner + 1-tap bundle | వెనుకకు ప్రణాళిక + 1-ట్యాప్ కట్ట | literal; "కట్ట" (bundle) and "వెనుకకు ప్రణాళిక" may not be understood |
| te.downloadBundle / tripSelectAria / bundleDone | .ics bundle / calendar bundle / multi-event | కట్ట / బహుళ-కార్యక్రమ | same term choice as above |
| te.didYouMean | Did you mean: | మీరు అనుకున్నది: | "మీ ఉద్దేశం ఇదేనా:" may be more natural |
| te.motifGanesha | Ganesha arch emblem | గణేశ వంపు చిహ్నం | "వంపు" (curve/bend) vs "తోరణం" (arch gateway); check what the drawing shows |
| te.stateOpened | Opened · check portal for slots left | …మిగిలిన స్థానాల కోసం… | "స్థానాలు" vs "స్లాట్లు" (yatraAlreadyOpen uses స్లాట్లు); pick one |
| te.liveIst | Live IST | ప్రత్యక్ష IST | is "ప్రత్యక్ష" right for a live clock, or "ఇప్పటి IST సమయం"? |
| te.releaseDayMode | Release-day mode | విడుదల రోజు విధానం | "విధానం" (method/policy) for a UI mode; maybe "మోడ్" |
| te.festAwait_chithirai | Chithirai Thiruvizha 2027 | చిత్తిరై ఉత్సవం 2027 | keep the temple's own word "తిరువిళా" or translate as "ఉత్సవం"? |
| te.festAwait_painkuni (changed) | Painkuni Utsavam 2027 | పైంకుని ఉత్సవం 2027 | I changed పంగుని → పైంకుని to match the Kerala temple's name; confirm the Telugu spelling (పైంకుని / పైన్‌కుని) |
| te.festName_guruNanak | Guru Nanak Gurpurab | గురునానక్ జయంతి | "జయంతి" is the common Telugu term, but the English uses "Gurpurab"; keep? |
| te.stTabVisit (changed) | Visit | సందర్శన | short tab label; "సందర్శన" vs "సందర్శనం" |
| te.ccReplaces (changed) | Using a circuit replaces the temples already in your plan. | …తొలగిపోయి, వాటి స్థానంలో ఈ మార్గంలోని ఆలయాలు వస్తాయి | new wording is longer; check it reads naturally |
| te.bkImport / bkExport | Bring in a copy / Save a copy | ప్రతి తీసుకురండి / ప్రతి సేవ్ చేయండి | does "ప్రతి" read as "copy" here or as "every"? Maybe "కాపీ" |
| te.fcSenior | 60 or older | 60 ఏళ్లు లేదా అంతకు పైబడినవారు | long for a selector option; "60+ ఏళ్లు" may fit better |
| te.credit / footerReviewed | A Shenick Jain Product | షెనిక్ జైన్ యొక్క ఉత్పత్తి | owner's rule is that the line reads "A Shenick Jain Product"; confirm whether to keep this translated or keep the English line |
| te.checkLogin | Signed in on the official site or app… | …సైన్ ఇన్ అయి ఉండండి (imperative) | other checklist items are statements ("…ఉంది"); match the tone? |

### Temple guide text

| key or path | English | current translation | what to check |
|---|---|---|---|
| templates.guideAll / guideIndexTitle / guideIndexHeading | All temple guides / Temple Darshan Guides | అన్ని దేవాలయ మార్గదర్శకాలు | "మార్గదర్శకాలు" usually means "guidelines", not guide pages. Would "గైడ్‌లు" or "మార్గదర్శి పేజీలు" read better? |
| templates.guidePlanner | Open interactive planner | ఇంటరాక్టివ్ ప్రణాళికను తెరవండి | "ప్రణాళిక" = a plan, not a planner tool. "ప్లానర్" or "ప్రణాళిక సాధనం"? |
| templates.guidePeakFestivals, festivalNames["Rath Yatra window"], ["Guruvayur Ekadashi window"], statusPassed | Peak festival windows / ... window | గరిష్ఠ పండుగ విండోలు / రథయాత్ర విండో | "విండో" as a time span is an English calque. "సమయం", "కాలం" or "వ్యవధి" more natural? |
| templates.guideDescription | ...and the {portalLabel} ({domain}) | ...అధికారిక పోర్టల్ ({domain}) | English swaps in "listed site" for temples whose domain is unconfirmed (Khatu Shyam); the Telugu template always says "official portal". Code/template issue — check whether the template should be neutral |
| templates.guideIndexBody | (page body) Quota status ... Rules last reviewed {date}. (meta) Readable guides ... Independent; no agents, no ticket sales. | Body version translated | One key is used with two different English fallbacks in scripts/prerender.mjs; Telugu matches the body version only |
| templates.proseNote | (no English found in src/ or scripts/) | దేవాలయ సారాంశాలు ... ఆంగ్ల పేరు కింద ఉంచబడింది | Key seems unused; could not compare against English |
| templates.cadenceCheck | No confirmed release day or time is published here, on purpose: guessing one could send you to the portal on the wrong day. | నిర్ధారించబడిన విడుదల రోజు లేదా సమయం ఇక్కడ ప్రచురించబడలేదు, ఉద్దేశపూర్వకంగా: ఒకదాన్ని ఊహించడం మిమ్మల్ని తప్పు రోజున పోర్టల్‌కు పంపగలదు. | Meaning is right; word order is English-like. Natural rewording? |
| calendarNames["Ganesh Chaturthi"] | Ganesh Chaturthi | గణేశ చతుర్థి | Telugu readers usually say "వినాయక చవితి". Which should the site use? |
| calendarNames["Parsva Ekadashi"] | Parsva Ekadashi | పార్శ్వ ఏకాదశి | Telugu calendars often call this "పరివర్తిని ఏకాదశి". Keep, or add the familiar name? |
| calendarNames["Devuthani Ekadashi"] | Devuthani Ekadashi | దేవుత్థానీ ఏకాదశి | Telugu calendars usually use "ఉత్థాన ఏకాదశి" / "ప్రబోధిని ఏకాదశి" |
| calendarNames["Devshayani Ekadashi"] | Devshayani Ekadashi | దేవశయనీ ఏకాదశి | Telugu calendars usually say "తొలి ఏకాదశి" / "శయన ఏకాదశి" |
| temples.tirumala.bookingNotes | Kalyanotsavam / Unjal / Sahasra Deepalankara | కల్యాణోత్సవం / ఊంజల్ / సహస్ర దీపాలంకార సేవలను | TTD's own Telugu: కల్యాణోత్సవం vs కళ్యాణోత్సవం, and "ఊంజల్ సేవ". Could not reach TTD's Telugu seva pages to confirm |
| temples.tirumala.lockerRules / checklist | Kalyanakatta, PAC halls | కళ్యాణకట్ట, PAC హాళ్లు | Spelling కళ్యాణకట్ట vs కల్యాణకట్ట (TTD usage); "PAC" left as acronym |
| temples.kashi (several) | Sugam Darshan | సుగమ్ దర్శనం / సుగమ దర్శనం | Spelled two ways (officialNote, summary, freeDarshan use సుగమ్; bookingNotes uses సుగమ). Pick one |
| temples.kashi.darshanTimings | Bhog Aarti | భోగ హారతి (summary: భోగ్) | Spelled two ways; pick one |
| temples.jagannath.freeDarshan | Paramanika fee | పరమాణిక రుసుము | Odia term (often written "Parimanika"); check the Telugu spelling |
| temples.jagannath.freeDarshan | Sahanamela | సహనమేళా | Check the Telugu spelling of Sahana Mela |
| temples.vaishno-devi.officialNote / idProof | RFID Yatra Access Card | యాత్రా యాక్సెస్ కార్డు / యాత్రా ప్రవేశ కార్డు | Two renderings in the same temple; pick one |
| temples.vaishno-devi.freeDarshan | Adhkuwari, Sanjichhat | అధ్‌కువారి, సాంఝీఛత్ | Spelling of the place names (Ardhkuwari / Sanjichhat) |
| temples.sabarimala.dressCode | The irumudi is carried for the holy climb. | పవిత్ర కొండ ఎక్కేటప్పుడు ఇరుముడిని వెంట తీసుకెళ్తారు. | My rewrite. Should "holy climb" be the 18 steps (పదునెట్టాంబడి) specifically? Kept general because the English is general |
| temples.sabarimala.summary | ...reopened for darshan at 4 PM on 30 Dec. | సాయంత్రం 4 గంటలకు, 30 డిసెంబర్‌న ... | "4 PM" given as "సాయంత్రం 4 గంటలకు" (evening). Meaning matches; check whether to use "4 PMకి" for consistency with the rest of the file |
| temples.mahakal.darshanTimings | Shree Mahakaal Aarti | శ్రీ మహాకాళ హారతి | Check the form (మహాకాళ / మహాకాల్) |
| temples.siddhivinayak.darshanTimings | On Tuesday darshan starts at 3:15 AM and the doors close at 11:30 PM. | మంగళవారం దర్శనం 3:15 AM మొదలై తలుపులు 11:30 PM మూస్తారు. | Missing case endings ("3:15 AMకి", "11:30 PMకి"); reads a bit clipped |
| temples.kedarnath-badrinath.darshanTimings | Seasonal. | సీజనల్. | English loan word; "కాలానుగుణం" (used for Amarnath) would be consistent |
| temples.guruvayur.lockerRules | Kerala Tourism says children may wear shorts if the upper body is not covered. | పై శరీరం కప్పుకోకపోతే పిల్లలు షార్ట్స్ ధరించవచ్చని... | Faithful to the English, but the English itself reads oddly; check the source meaning (likely "boys may wear shorts with no shirt") |
| temples.golden-temple (officialNote, bookingNotes vs summary, lockerRules) | SGPC | ఎస్జీపీసీ / SGPC | Written in both Telugu script and Latin; pick one |
| temples.banke-bihari.bookingNotes | Ignore agents selling “curtain VIP”. | “తెర వీఐపీ” అమ్మే ఏజెంట్లను విస్మరించండి. | Does "తెర వీఐపీ" make sense to a Telugu reader? |
| temples.omkareshwar.darshanTimings | Mangal Darshan 5:00 AM to 12:20 PM ... Shayan Darshan 10:00 PM to 10:30 PM | ఉదయం 5:00 నుండి మధ్యాహ్నం 12:20 వరకు ... రాత్రి 10:00 నుండి 10:30 వరకు | Uses ఉదయం/మధ్యాహ్నం/సాయంత్రం/రాత్రి instead of AM/PM. Times match; check whether to keep or use AM/PM like other temples |
| crowdReasons["Regular weekday darshan"] | Regular weekday darshan | సాధారణ పనిదిన దర్శనం | My fix. Is "పనిదిన" natural here, or is "వారం మధ్య రోజుల దర్శనం" better? |
| crowdReasons["Friday travel build-up"] | Friday travel build-up | శుక్రవారం పెరిగే ప్రయాణ రద్దీ | My fix; check naturalness as a short calendar label |

## Hindi (41 lines)

### Buttons, labels and temple names

| key or path | English | current translation | what to check |
|---|---|---|---|
| hi.navCalendar / calTitle / calCaption / calDayAriaOne / calDayAriaMany / calEmptyRange | Release calendar / Quota release(s) | प्रकाशन कैलेंडर / कोटा प्रकाशन / 1 प्रकाशन | "प्रकाशन" means publication. Would "कोटा जारी होने का कैलेंडर", "कोटा रिलीज़" or "जारी कोटा" read more naturally? Keep the nav label short. |
| hi.rhReadyAccount, rhReadyPhone, rhReadyAgents | I have signed in… / I will open… / I will book… | कर चुका हूँ / खोल लूँगा / बुक करूँगा | First-person verbs are masculine. Is there a natural gender-neutral wording (e.g. "लॉगिन हो चुका है", "{domain} 10 मिनट पहले खोलना है")? |
| names-hi kedarnath-badrinath vs hi.colBadrinath, colCharDhamSub, festAwait_kedarnathOpening | Badrinath | बदरीनाथ (names) / बद्रीनाथ (hi.ts, prose-hi) | The site uses both spellings. BKTC and Uttarakhand government seem to write बदरीनाथ. Pick one for all files. Not changed here because prose-hi uses बद्रीनाथ throughout. |
| names-hi quotaTitles.padmanabha-vazhipadu, guruvayur-vazhipadu | Vazhipadu | वझिपाडु | Is वझिपाडु the usual Hindi transliteration of Malayalam വഴിപാട്? Other options: वऴिपाडु, वलिपाडु. |
| names-hi quotaTitles.guruvayur-vazhipadu, forLabels 'Devaswom services' | Devaswom | देवस्वोम | Check against the Hindi form Guruvayur Devaswom uses (देवस्वम्?). |
| hi.timelineStop19 | Arjitha e-Dip | अर्जित ई-डिप | Should TTD's Hindi "आर्जित" spelling be used, and should it say "अर्जित सेवा ई-डिप"? Not confirmed on TTD's Hindi pages. |
| hi.festAwait_tirumalaBrahmotsavam | Salakatla Brahmotsavam 2027 | सालकट्ल ब्रह्मोत्सवम 2027 | Check TTD's Hindi spelling (सालकटला / सालकट्ला ब्रह्मोत्सव?). |
| hi.festAwait_chithirai | Chithirai Thiruvizha 2027 | चित्तिरै तिरुविझा 2027 | Check the usual Hindi transliteration for Madurai's festival (चिथिरई तिरुविझा?). |
| hi.festAwait_painkuni (changed) | Painkuni Utsavam 2027 | पैंकुनी उत्सवम 2027 | Changed from पंगुनी to follow the temple's Malayalam name. Please confirm पैंकुनी reads naturally. |
| hi.tripKicker | Reverse planner + 1-tap bundle | उल्टा योजनाकार + 1-टैप बंडल | Literal. Would "पीछे से योजना" or "यात्रा की तारीख से बुकिंग की तारीख" read better? |
| hi.checkerKicker | Zero-broker safety tool | बिना दलाल सुरक्षा उपकरण | Literal. Maybe "दलाल-मुक्त सुरक्षा जाँच"? |
| hi.pushNotSubscribed | Native browser push — zero login… | मूल ब्राउज़र पुश — … | "मूल" (original/root) may confuse. Maybe "ब्राउज़र की अपनी पुश सूचना"? |
| hi.othersEmpty, awaitingNote, trustAwaitingExplain, calEmptyAwaiting | No (other) dated release(s) we can confirm / stand behind | तिथि-निर्धारित जारी जानकारी / तिथि वाली कोई जारी जानकारी | Awkward. Maybe "तय तारीख वाली कोई घोषणा नहीं जिसकी हम पुष्टि कर सकें"? |
| hi.calIntro | Undated quotas are listed as awaiting an official announcement | …आधिकारिक घोषणा की प्रतीक्षा में के रूप में सूचीबद्ध हैं | "प्रतीक्षा में के रूप में" is clumsy. |
| hi.mtNextOpening, stNextOpening, mtNoDate | Next opening | अगली ओपनिंग | English loanword. "अगली बुकिंग कब खुलेगी" or "अगला खुलना"? |
| hi.jnIntro | collect a drawn stamp for each | हर एक के लिए एक बनी हुई मुहर पाएँ | "बनी हुई" means made. Maybe "चित्रित मुहर"? |
| hi.stTabVisit | Visit | यात्रा | Same word as tabYatra "मेरी यात्रा" and other "trip" labels. Would "दर्शन यात्रा" or "जाने से पहले" be clearer for the visit-info tab? |
| hi.timelineStop23 | Senior quota | वरिष्ठ कोटा | Would "वरिष्ठ नागरिक कोटा" be clearer? It may be too long for the timeline. |
| names-hi forLabels 'morning darshan', 'darshan day' | morning darshan / darshan day | सुबह का दर्शन / दर्शन दिवस | Is "सुबह के दर्शन" / "दर्शन का दिन" more natural? |
| hi.sourceKindPress | press report | अखबार की खबर | Elsewhere "समाचार माध्यम" is used, and some reports are online. Maybe "समाचार रिपोर्ट"? |
| prose-hi cadenceDaysAhead (not my file) | — | भेंट तिथि से… | Same "भेंट" = offering misreading as the pilVisitDate fix. Flagging for the prose-hi worker. |

### Temple guide text

| key or path | English | current translation | what to check |
|---|---|---|---|
| templates.guideDescription (all temples; affects every language) | ...ID rules and the {portalLabel} ({domain}). portalLabel = "official portal", or "listed site (not confirmed as official)" for Khatu Shyam | ...ID नियम और आधिकारिक पोर्टल ({domain})। | The template has no placeholder for portalLabel, so on Khatu Shyam's guide the Hindi (and other languages) call an unconfirmed site "official portal". Needs a code change (e.g. a {portal} placeholder or a second template key), not just a wording change. |
| temples.jagannath.darshanTimings (my fix) | Darshan follows the temple niti, with ritual closures. | दर्शन मंदिर की नीति (दैनिक अनुष्ठान-क्रम) के अनुसार होता है, और अनुष्ठानों के समय दर्शन बंद रहता है। | Is "नीति" with the gloss natural for Hindi readers, or is "नीति-कांति / सेवा-क्रम" more usual for Puri? |
| temples.jagannath.freeDarshan | Darshan is free at Sahanamela ... needs the Paramanika fee. | सहनमेला ... परमाणिक शुल्क | Spelling of Odia terms: सहन मेला / सहनामेला; परमाणिक / पारमाणिक दर्शन. |
| temples.sabarimala.summary / crowdNotes / darshanTimings | Mandala Pooja; Mandala-Makaravilakku | मंडल पूजा (summary) but मंडला पूजा (crowdNotes) and मंडला-मकरविलक्कु (darshanTimings) | Pick one form (मंडल is the usual Hindi) and make all three match. |
| temples.sabarimala.dressCode | Follow Devaswom notices | देवस्वोम सूचनाओं | देवस्वोम vs देवस्वम् — which spelling Hindi readers expect (also used for Guruvayur). |
| temples.padmanabhaswamy / guruvayur (idProof, freeDarshan, bookingNotes, checklist) | vazhipadu | वझिपाडु | Malayalam വഴിപാട്; is वझिपाडु the right Hindi rendering, or वऴिपाडु / वळिपाडु? |
| temples.padmanabhaswamy.dressCode | set-mundu (mundum neriyathum) | सेट-मुंडु (मुंडुम नेरियथुम) | मुंडुम नेरियतुम / नेरियाथुम — preferred transliteration. |
| temples.meenakshi.crowdNotes | the Chithirai festival in April | चिथिराई त्योहार | Hindi usually writes चित्तिरै उत्सव / चित्रा उत्सव; choose the form readers will recognise. |
| temples.srisailam.officialNote + dressCode (my fix) | Andhra Pradesh Endowments | आंध्र प्रदेश धर्मस्व विभाग | Confirm the Hindi name of the AP Endowments Department (धर्मस्व विभाग vs देवादाय विभाग). |
| temples.vaishno-devi.freeDarshan (my fix) | Adhkuwari | अधकुंवारी | Shrine Board Hindi may use अर्धकुंवारी; confirm. |
| temples.tirumala.bookingNotes | Unjal | उंजल | TTD Hindi seva name may be ऊंजल सेवा; same form is in names-hi.ts, so change both together if needed. |
| temples.tirumala.dressCode | men in a dhoti or pyjama with an upper cloth | ...ऊपरी वस्त्र (अंगवस्त्र) | Adds "(अंगवस्त्र)", not in English. Harmless gloss, or drop it? |
| temples.siddhivinayak.darshanTimings | Vinayaki Chaturthi, Sankashti and Ganesh Jayanti have closures | ...पर बंदी रहती है | "बंदी" for closures is understood but can read as "prisoner"; maybe "दर्शन कुछ समय बंद रहता है". |
| temples.kedarnath-badrinath.summary; templates.guideDisclaimer; many others | Confirm the dates every year / Always confirm the final notice there | हर साल तिथियाँ पुष्टि करें / अंतिम सूचना हमेशा पुष्टि करें | The "X पुष्टि करें" pattern is used throughout; standard Hindi is "X की पुष्टि करें". A native speaker should decide whether to switch everywhere (left as is to keep the diff small). |
| templates.shareNext | Next: {title} for {label} ({verb} {when} IST, {countdown}). | अगला: {label} के लिए {title} ({verb} {when} IST, {countdown})। | With verb = "जाँच करें" this reads "(जाँच करें 10:00 AM IST, …)". Maybe shareVerbCheck should be "जाँचें" or the order changed. |
| calendarNames["Sharad Navratri begins"] | Sharad Navratri begins | शारदीय नवरात्रि शुरू होती है | A full sentence on a calendar label; "शारदीय नवरात्रि आरंभ" would match the festival-name style. |
| quotaSources[...homam tickets...] | January 2027 homam tickets | जनवरी 2027 होम टिकटों | TTD's own Hindi may say होमम; confirm. |
| temples.omkareshwar.summary | It does not publish a release time. | वह रिलीज़ का समय प्रकाशित नहीं करता। | Other strings say "जारी होने का समय"; pick one term. |
| whole file | — | हेलीकॉप्टर / हेलिकॉप्टर; सेवाएं / सेवाएँ; शृंगार / श्रृंगार; मुफ़्त / निःशुल्क; पूजाएं / पूजाएँ | These spelling variants are mixed across temples. It's style only, but one style would look cleaner. |
| templates.guideReviewed (my fix) | Last checked {date}. Book only on the official portal above. | अंतिम जाँच {date} को हुई। केवल ऊपर दिए आधिकारिक पोर्टल पर बुक करें। | Check that it reads naturally on the guide page. |

## Kannada (54 lines)

### Buttons, labels and temple names

| key or path | English | current translation | what to check |
|---|---|---|---|
| kn.ts timelineStop19 / names quotaTitles.ttd-arjitha | Arjitha e-Dip / Srivari Arjitha Seva Electronic Dip | ಅರ್ಜಿತ ಇ-ಡಿಪ್ / ಶ್ರೀವಾರಿ ಅರ್ಜಿತ ಸೇವಾ ಎಲೆಕ್ಟ್ರಾನಿಕ್ ಡಿಪ್ | Does TTD's Kannada page call it "ಲಕ್ಕಿ ಡಿಪ್" / "ಎಲೆಕ್ಟ್ರಾನಿಕ್ ಡಿಪ್"? Not confirmed from a TTD Kannada page |
| kn.ts timelineStop24 | ₹300 SED & Rooms | ₹300 ಎಸ್‌ಇಡಿ ಮತ್ತು ಕೊಠಡಿಗಳು | "ಎಸ್‌ಇಡಿ" is an English acronym in Kannada letters; would "ವಿಶೇಷ ಪ್ರವೇಶ ದರ್ಶನ" fit the timeline label better? |
| kn.ts timelineStop22 / names ttd-kalyanam | Kalyanam / Kalyanotsavam / Unjal | ಕಲ್ಯಾಣಂ / ಕಲ್ಯಾಣೋತ್ಸವಂ / ಉಂಜಲ್ | Telugu-style "-ಂ" endings vs Kannada "ಕಲ್ಯಾಣೋತ್ಸವ", "ಊಂಜಲ್/ಉಯ್ಯಾಲೆ"; which does TTD's Kannada material use? |
| names quotaTitles.ttd-anga, kn.ts timelineStop23 | Angapradakshinam | ಅಂಗಪ್ರದಕ್ಷಿಣಂ | Kannada readers may expect "ಅಂಗಪ್ರದಕ್ಷಿಣೆ"; kept TTD's Telugu-style form |
| names quotaTitles.ttd-senior | Senior Citizens / Differently Abled darshan | ಹಿರಿಯ ನಾಗರಿಕರು / ವಿಕಲಚೇತನರ ದರ್ಶನ | Changed from "ವಿಭಿನ್ನ ಸಾಮರ್ಥ್ಯದವರ"; confirm "ವಿಕಲಚೇತನ" (vs "ದಿವ್ಯಾಂಗ") is the preferred respectful term |
| kn.ts prefixReported, relForReported, relBannerSoonReported | Reported (date/time prefix) | ವರದಿಯಂತೆ | Changed to "as reported"; confirm it reads naturally before a date ("ವರದಿಯಂತೆ 5 ಜನವರಿ … IST") |
| kn.ts trustExpected | Expected, not confirmed | ನಿರೀಕ್ಷಿತ, ಖಚಿತವಾಗಿಲ್ಲ | Also used as a date prefix on quota cards; check it reads well there and fits the badge |
| kn.ts trustAwaiting | Announcement pending | ಅಧಿಕೃತ ಪ್ರಕಟಣೆಗಾಗಿ ಕಾಯಲಾಗುತ್ತಿದೆ | Long for a badge; "ಪ್ರಕಟಣೆ ಬಾಕಿ ಇದೆ" may fit better |
| kn.ts prefixOpens / relForConfirmed | Opens / opens {date} IST | ತೆರೆಯುತ್ತದೆ (before the date) | Verb-first order "ತೆರೆಯುತ್ತದೆ {date} IST" is un-Kannada; check if acceptable in the compact card line |
| kn.ts relClockExpected / relBannerOpenExpected | Expected to be open (now) | ತೆರೆದಿರುತ್ತದೆ ಎಂದು ನಿರೀಕ್ಷಿತ | Slightly stiff; "ತೆರೆದಿರುವ ನಿರೀಕ್ಷೆ ಇದೆ" may be more natural |
| kn.ts tripKicker | Reverse planner + 1-tap bundle | ಹಿಮ್ಮುಖ ಯೋಜಕ + 1-ಟ್ಯಾಪ್ ಬಂಡಲ್ | Literal; is "ಹಿಮ್ಮುಖ ಯೋಜಕ" understandable? |
| kn.ts tripTargetMonth | Target visit month | ಗುರಿ ಭೇಟಿ ತಿಂಗಳು | Literal; maybe "ಭೇಟಿ ನೀಡಲು ಬಯಸುವ ತಿಂಗಳು" |
| kn.ts mediaCreditsLink | Photo and sound credits | ಫೋಟೋ ಮತ್ತು ಧ್ವನಿಯ ಕೃತಜ್ಞತೆ | "ಕೃತಜ್ಞತೆ" = gratitude; usual credit line is "ಕೃಪೆ" (e.g. "ಫೋಟೋ ಮತ್ತು ಧ್ವನಿ ಕೃಪೆ") |
| kn.ts chantCredit | Chant: {title}, recorded by {author} | ಮಂತ್ರ: {title}, ಧ್ವನಿಮುದ್ರಣ {author} | Missing "by"; maybe "{author} ಅವರ ಧ್ವನಿಮುದ್ರಣ" |
| kn.ts yatraFocusAny | Show the first openings | ಮೊದಲು ತೆರೆಯುವವನ್ನು ತೋರಿಸಿ | "ಮೊದಲು" can read as "first, show…"; maybe "ಮೊದಲ ತೆರೆಯುವಿಕೆಗಳನ್ನು ತೋರಿಸಿ" |
| kn.ts liveIst | Live IST | ನೇರ IST | Clock label; is "ನೇರ" (live broadcast) right for a live clock? |
| kn.ts pushIosTip | On iPhone, tap Share → Add to Home Screen … | ಐಫೋನ್‌ನಲ್ಲಿ, … ಶೇರ್ → ಹೋಮ್ ಸ್ಕ್ರೀನ್‌ಗೆ ಸೇರಿಸಿ ಒತ್ತಿ | Should the iOS menu names match what a Kannada-language iPhone shows ("ಹಂಚಿಕೊಳ್ಳಿ" etc.) or what an English-language iPhone shows? |
| kn.ts pushPrivacy | … for up to 180 days. … | … 180 ದಿನಗಳವರೆಗೆ ಉಳಿಸಲಾಗುತ್ತದೆ | Confirm it reads as "at most 180 days" (not "for 180 days"); "ಗರಿಷ್ಠ 180 ದಿನಗಳವರೆಗೆ" is stronger |
| kn.ts sourceKind*, bkOfficial, festPageMeta etc. | site | ತಾಣ in some strings, ಸೈಟ್ in others | Pick one word for "site" across the UI |
| kn.ts todayClosedLater / bookDaily etc. | at {time} IST | "IST ಕ್ಕೆ" in some strings, "IST ಗೆ" in others | Pick one case ending after "IST" |
| kn.ts bookTrustFixed | {trust}: {date} IST ({label}) | {trust}: {date} IST ಗೆ ({label}) | Has "ಗೆ" while bookTrustOpens does not; make consistent |
| kn.ts finderNoMatch | No temple matches that yet. … | ಇದಕ್ಕೆ ಹೊಂದುವ ದೇವಾಲಯ ಇಲ್ಲ. … | "yet" (ಇನ್ನೂ) is missing; minor |
| kn.ts festName_guruNanak | Guru Nanak Gurpurab | ಗುರು ನಾನಕ್ ಜಯಂತಿ | "ಜಯಂತಿ" is the common Indian usage; check if "ಗುರುಪುರಬ್" is preferred |
| kn.ts festName_vaisakhi | Vaisakhi | ವೈಶಾಖಿ | vs "ಬೈಸಾಖಿ"; both seen |
| names quotaDetails.ttd-arjitha | … winners had to pay by noon on the 23rd | … 23 ರಂದು ಮಧ್ಯಾಹ್ನದೊಳಗೆ … | "ಮಧ್ಯಾಹ್ನ" can mean the whole afternoon; "noon" = 12 PM, but adding "12" would break digit parity. Check wording, e.g. "ನಡುಮಧ್ಯಾಹ್ನದೊಳಗೆ" |
| names quotaDetails.amarnath-registration | … at designated bank branches. The Shrine Board … | ಸೂಚಿತ ಬ್ಯಾಂಕ್ ಶಾಖೆಗಳಲ್ಲಿ … ದೇವಸ್ಥಾನ ಮಂಡಳಿ | "ನಿಗದಿತ" may be better than "ಸೂಚಿತ"; "ದೇವಸ್ಥಾನ ಮಂಡಳಿ" vs "ಶ್ರೈನ್ ಬೋರ್ಡ್" (board's own name) |
| names temples.tirumala…amarnath deity | Lord X | ಭಗವಾನ್ X; amarnath "ಶಿವ (ಬಾಬಾ ಬರ್ಫಾನಿ)" without ಭಗವಾನ್ | Kannada often uses "ಶ್ರೀ X"; amarnath is inconsistent with the rest |
| names forLabels 'rolling Sansthan slots' / 'rolling official slots' | rolling … slots | ನಿರಂತರ … ಸ್ಲಾಟ್‌ಗಳು | Is "ನಿರಂತರ" right for slots released on a rolling window basis? |

### Temple guide text

| key or path | English | current translation | what to check |
|---|---|---|---|
| temples.kashi.checklist[2] | Report for Mangala Aarti by 2:30 AM | ಬೆಳಿಗ್ಗೆ 2:30 ರೊಳಗೆ | Is ಬೆಳಿಗ್ಗೆ natural for 2:30 AM, or should it be ಬೆಳಗಿನ ಜಾವ 2:30 / ನಸುಕಿನ 2:30 so no one reads it as a later morning hour? Same question for sabarimala.darshanTimings "ಬೆಳಿಗ್ಗೆ 3 ರಿಂದ" (3 AM) |
| templates.crowdExtreme | Extreme | ಅತಿಯಾದ | As a crowd-level label after "ಜನಸಂದಣಿ ಮಟ್ಟ:" ಅತಿಯಾದ ("excessive") sounds odd; ಅತಿ ಹೆಚ್ಚು may fit better beside ಹೆಚ್ಚು. UI file kn.ts uses ಅತಿಯಾದ too, so change both together |
| temples.jagannath.freeDarshan | Darshan is free at Sahanamela | ಸಹನಮೇಳದಲ್ಲಿ | Odia form is Sahana Mela; check whether ಸಹಣ ಮೇಳ / ಸಹನ ಮೇಳ reads right. Also ಪರಮಾಣಿಕ for Paramanika |
| temples.jagannath.darshanTimings | Darshan follows the temple niti, with ritual closures. | ದೈನಂದಿನ ವಿಧಿಗಳ (ನೀತಿ) ಕ್ರಮವನ್ನು ಅನುಸರಿಸುತ್ತದೆ; ವಿಧಿಗಳ ಸಮಯದಲ್ಲಿ ದರ್ಶನ ಮುಚ್ಚಿರುತ್ತದೆ | I fixed this (ನೀತಿ alone reads as "policy"); confirm ವಿಧಿ is the best word for Puri's niti |
| temples.sabarimala.dressCode | The irumudi is carried for the holy climb. | ಪವಿತ್ರ ಬೆಟ್ಟ ಹತ್ತುವಾಗ ಇರುಮುಡಿಯನ್ನು ಕೊಂಡೊಯ್ಯಲಾಗುತ್ತದೆ | I fixed ಏರಿಕೆ; check the wording. Kannada Ayyappa devotees may expect a reference to the ಹದಿನೆಂಟು ಮೆಟ್ಟಿಲು (18 steps), but the English does not say it |
| temples.sabarimala (several) | Virtual-Q, Sannidhanam, Harivarasanam, Makaravilakku | ವರ್ಚುವಲ್-Q, ಸನ್ನಿಧಾನಂ, ಹರಿವರಾಸನಂ, ಮಕರವಿಳಕ್ಕು | Kannada readers often say ಸನ್ನಿಧಾನ, ಮಕರ ಜ್ಯೋತಿ; check whether to keep the Malayalam -ಂ endings |
| temples.vaishno-devi.idProof / kedarnath-badrinath.idProof | check post / checkpoint | ತಪಾಸಣಾ ಠಾಣೆ | ಠಾಣೆ usually means a police station; bookingNotes uses ತಪಾಸಣಾ ಕೇಂದ್ರ. Is ಚೆಕ್ ಪೋಸ್ಟ್ or ತಪಾಸಣಾ ಕೇಂದ್ರ better? |
| temples.vaishno-devi.freeDarshan | Adhkuwari, Sanjichhat | ಅಧಕ್ವಾರಿ, ಸಾಂಜಿಛತ್ | Confirm spelling (ಅರ್ಧಕುವಾರಿ / ಅಧ್‌ಕುವಾರಿ are also seen) |
| temples.golden-temple.darshanTimings | the Palki Sahib leave at about 9:45 PM for the night | ಪಲ್ಲಕ್ಕಿ ಸಾಹಿಬ್ ರಾತ್ರಿಗಾಗಿ ... ಹೊರಡುತ್ತದೆ | Palki Sahib is a Sikh proper name; should it stay ಪಾಲ್ಕಿ ಸಾಹಿಬ್? Is "ರಾತ್ರಿಗಾಗಿ ಹೊರಡುತ್ತದೆ" clear (procession to Sri Akal Takht for the night)? |
| temples.golden-temple.lockerRules | follow the shrine's maryada | ಕ್ಷೇತ್ರದ ಮರ್ಯಾದೆಯನ್ನು ಪಾಲಿಸಬೇಕು | Maryada here means the Sikh code of conduct; Kannada ಮರ್ಯಾದೆ leans towards "honour/respect". Is it understood as "rules of conduct"? |
| temples.golden-temple.officialNote vs lockerRules | SGPC | ಎಸ್‌ಜಿಪಿಸಿ / SGPC | Same acronym written two ways in one temple; pick one |
| temples.padmanabhaswamy.checklist[0] | before you reach East Fort | ಪೂರ್ವ ಕೋಟೆಗೆ | East Fort is a place name in Thiruvananthapuram; ಈಸ್ಟ್ ಫೋರ್ಟ್ may be what a traveller looks for |
| temples.padmanabhaswamy.crowdNotes | Painkuni, Alpashi | ಪೈಂಕುನಿ, ಅಲ್ಪಶಿ | Check the Kannada forms of these Malayalam month festivals (ಅಲ್ಪಶಿ / ಐಪ್ಪಸಿ) |
| temples.rameswaram.summary | third corridor | ಮೂರನೇ ಕಾರಿಡಾರ್ | ಮೂರನೇ ಪ್ರಾಕಾರ / ಹೊರ ಪ್ರಾಕಾರ may be the natural temple word |
| temples.srisailam.officialNote vs dressCode | Andhra Pradesh Endowments | ಮುಜರಾಯಿ ಇಲಾಖೆ / ದತ್ತಿ ಇಲಾಖೆ | Two different terms for the same department in one temple; ಮುಜರಾಯಿ is the Karnataka term. Pick one |
| temples.kamakhya (several) | the Devalaya says / Devalaya portal | ದೇವಾಲಯ ಹೇಳುತ್ತದೆ / ದೇವಾಲಯ ಪೋರ್ಟಲ್ | "Devalaya" here is the temple's managing body; ದೇವಾಲಯ reads as "the temple". Acceptable, or should it be ದೇವಾಲಯ ಆಡಳಿತ? |
| temples.kamakhya.darshanTimings | Doors open at 8:00 AM, close for bhog at 1:00 PM, reopen at 2:30 PM | 8:00 AM ತೆರೆದು, ಭೋಗಕ್ಕಾಗಿ 1:00 PM ಮುಚ್ಚಿ, 2:30 PM ಮತ್ತೆ ತೆರೆದು | Missing ಗೆ after each time; check if it reads naturally |
| temples.dwarka.darshanTimings | Morning session from about 6:30 AM ... evening from about 5:00 PM | ಬೆಳಿಗ್ಗೆ ಅವಧಿ ಸುಮಾರು ಬೆಳಿಗ್ಗೆ 6:30 ... ಸಂಜೆ ಸುಮಾರು ಸಂಜೆ 5:00 | Doubled ಬೆಳಿಗ್ಗೆ/ಸಂಜೆ; mild, confirm |
| temples.shirdi.freeDarshan | General darshan is through the darshan queue complex. | ಸಾಮಾನ್ಯ ದರ್ಶನ ದರ್ಶನ ಸರದಿ ಸಂಕೀರ್ಣದ ಮೂಲಕ | Doubled ದರ್ಶನ ದರ್ಶನ reads like a typo though grammatical |
| temples.guruvayur.dressCode vs checklist[0] | dhoti / mundu | ಪಂಚೆ / ಮುಂಡು | English uses dhoti in one place and mundu in the other; check both read as the same white cloth |
| calendarNames (Purnima rows) | Pausha Purnima, Magha Purnima ... | ಪೌಷ ಪೂರ್ಣಿಮಾ, ಮಾಘ ಪೂರ್ಣಿಮಾ ... | Kannada calendars say ಪುಷ್ಯ ಮಾಸ and ಹುಣ್ಣಿಮೆ / ಪೂರ್ಣಿಮೆ; decide whether to localise (ಪುಷ್ಯ ಪೂರ್ಣಿಮೆ) or keep the pan-Indian forms |
| calendarNames["Devuthani Ekadashi"], ["Parsva Ekadashi"] | Devuthani / Parsva Ekadashi | ದೇವುಥಾನಿ / ಪಾರ್ಶ್ವ ಏಕಾದಶಿ | Kannada panchangas usually say ಉತ್ಥಾನ / ಪ್ರಬೋಧಿನಿ ಏಕಾದಶಿ and ಪರಿವರ್ತಿನಿ ಏಕಾದಶಿ |
| crowdReasons["Friday travel build-up"] | Friday travel build-up | ಶುಕ್ರವಾರ ಪ್ರಯಾಣದ ಏರಿಕೆ | ಏರಿಕೆ = "increase"; ಶುಕ್ರವಾರ ಪ್ರಯಾಣಿಕರ ದಟ್ಟಣೆ ಹೆಚ್ಚಳ may be clearer |
| templates.guideDescription | ...and the official portal / listed site (not confirmed as official) ({domain}) | ...ಮತ್ತು ಬುಕಿಂಗ್ ತಾಣ ({domain}) | I made this neutral because one template serves both confirmed and unconfirmed (Khatu Shyam) sites. Developer could add a {portal} placeholder so the official/unconfirmed label can be translated |
| templates.cadenceMonthly / cadenceMonthStart | for darshan about {months} month(s) ahead | ಸುಮಾರು {months} ತಿಂಗಳು ಮುಂದಿನ ದರ್ಶನಕ್ಕಾಗಿ | Check word order reads "for darshan about N months ahead", not "for the next darshan" |
| temples.kedarnath-badrinath.checklist[0] | Register every pilgrim | ಪ್ರತಿ ಭಕ್ತರನ್ನು | Singular/plural mix (ಪ್ರತಿ + ಭಕ್ತರು); ಪ್ರತಿಯೊಬ್ಬ ಯಾತ್ರಿಕರನ್ನು may be better |

## Marathi (50 lines)

### Buttons, labels and temple names

| key or path | English | current translation | what to check |
|---|---|---|---|
| mr.navCalendar / calTitle / calCaption / calDayAria* / calEmptyRange | Release calendar / quota releases | प्रसिद्धी कॅलेंडर, कोटा प्रसिद्धी | Does "प्रसिद्धी" read as "release of a quota" or as "publicity/fame"? Another option: "कोटा उघडण्याचे कॅलेंडर" |
| mr.tripAnswer, windowPassed, timelineNext, names forLabels 'official pass window', quotaTitles.vaishno-heli / somnath-rooms | booking window | मुदत | "मुदत" usually means a deadline or term. Is it natural for "the window when booking is open"? |
| mr.filterLabel / emptySearch | Filter | गाळा / गाळणी | Is "गाळा" natural in a UI, or would "फिल्टर करा" be better? |
| mr.mtAdd / mtRemove / mtSaveSheet / mtInList | Save {name} to My temples | {name} माझी मंदिरे मध्ये जतन करा | The list name is used as an inflected phrase with no quotes. Should it be “माझी मंदिरे” मध्ये, or reworded? |
| mr.fvIntro | What a first-time pilgrim meets, in order | पहिल्यांदा येणाऱ्या यात्रेकरूला क्रमाने जे भेटते | "जे भेटते" (meets) sounds literal. Maybe "ज्या गोष्टी समोर येतात" |
| mr.chantCredit | Chant: {title}, recorded by {author} | मंत्र: {title}, ध्वनिमुद्रण {author} | Would "ध्वनिमुद्रण: {author}" or "{author} यांनी ध्वनिमुद्रित केलेले" read better? |
| mr.tripCalmest | Calmest weekdays in {label} | सर्वात शांत कामाचे दिवस | The list shows dates. Is "कामाचे दिवस" right, or just "सर्वात शांत दिवस"? |
| mr.festRushAlert | Expect long queues: leave extra time and book early | लांब रांगा असतील: जादा वेळ ठेवा आणि ... आधीच बुक करा | "जादा" is colloquial (vs "अधिक"); "आधीच" vs "लवकर" (festRushNote uses लवकर) |
| mr.relBannerSoonReported | Reported at {time} IST · {left} left | {time} IST वाजता अहवालानुसार · ... | Word order. Maybe "अहवालानुसार {time} IST वाजता" |
| mr.trustStripLink + trustStripBody/End | ...paste any link into the [Fake Site Checker] below. | ...खाली दिलेल्या [बनावट साइट तपासणीत] चिकटवा. | The link text carries a locative ending so the spliced sentence works. Check that it reads right as one sentence |
| names-mr kedarnath-badrinath vs mr.colBadrinath / colCharDhamSub / festAwait_kedarnathOpening | Badrinath | बदरीनाथ (names) vs बद्रीनाथ (UI) | Two spellings on the site. Pick one (BKTC uses बदरीनाथ) |
| mr.sabarimala-vq detail vs other Virtual-Q lines | Virtual | व्हर्च्युअल (names quotaDetails) vs व्हर्चुअल (elsewhere) | Spelling is not the same everywhere. Pick one |
| names-mr kamakhya.deity | Maa Kamakhya | आई कामाख्या | Is "आई कामाख्या" natural, or "कामाख्या माता"? |
| names-mr meenakshi.deity | Lord Sundareswarar | भगवान सुंदरेश्वरर | Tamil-style ending (-रर). Would Marathi readers expect "सुंदरेश्वर"? |
| mr.festAwait_tirumalaBrahmotsavam | Salakatla Brahmotsavam | सालकट्ल ब्रह्मोत्सवम | Check the Devanagari spelling of the Telugu name (सालकटला?) |
| mr.festName_holi | Aamla Ekadashi to Dhulendi | आवळा एकादशी ते धुलिवंदन | Should Aamla Ekadashi be "आमलकी एकादशी"? Is "धुलिवंदन" the right Marathi word for Braj Dhulendi? |
| mr.timelineStop19 / quotaTitles.ttd-arjitha | Arjitha e-Dip / Srivari Arjitha Seva Electronic Dip | अर्जित ई-डिप / श्रीवारी अर्जित सेवा इलेक्ट्रॉनिक डिप | Check this against TTD's own form of "Lucky Dip / e-Dip" |
| names-mr quotaDetails.ttd-arjitha | winners had to pay by noon on the 23rd | 23 तारखेला दुपारपर्यंत पैसे भरावे लागले | Is "दुपारपर्यंत" clearly "by 12 noon" and not "by afternoon"? |
| names-mr forLabels 'rolling Sansthan slots' / 'rolling official slots' | rolling slots | सुरू असलेले संस्थान स्लॉट | Does "सुरू असलेले" get across "slots that keep opening day by day"? |
| mr.travelRail / nearestTrain | Nearest railway / Nearest train | जवळची रेल्वे | Maybe "जवळचे रेल्वे स्थानक" |
| mr.flagshipShowcase | Flagship showcase | प्रमुख प्रदर्शन | Is this natural as a section label? |

### Temple guide text

| key or path | English | current translation | what to check |
|---|---|---|---|
| calendarNames["Devuthani Ekadashi"] | Devuthani Ekadashi | प्रबोधिनी (देवउठनी) एकादशी | Changed in this review. Should it be just प्रबोधिनी एकादशी, or कार्तिकी एकादशी? Does the bracket fit in the calendar cell? |
| calendarNames["Parsva Ekadashi"] | Parsva Ekadashi | पार्श्व एकादशी | Marathi calendars usually say परिवर्तिनी एकादशी. Rename it, or add that name in brackets? |
| calendarNames["Makar Sankranti / Pongal"] | Makar Sankranti / Pongal | मकर संक्रांत / पोंगल | Changed from संक्रांति. Is संक्रांत or संक्रांती preferred? |
| calendarNames["Sharad Navratri begins"] | Sharad Navratri begins | शारदीय नवरात्री सुरू होते | Is नवरात्र / नवरात्रोत्सव more natural in Marathi than नवरात्री? Check the verb agreement too |
| calendarNames["Krishna Janmashtami"] | Krishna Janmashtami | कृष्ण जन्माष्टमी | Many Marathi readers say गोकुळाष्टमी. Keep it as is, or add that name? |
| calendarNames["Holika Dahan"] | Holika Dahan | होलिका दहन | Is होळी (होलिका दहन) clearer for Marathi readers? |
| crowdReasons["Regular weekday darshan"] | Regular weekday darshan | नेहमीचे आठवड्याच्या दिवसाचे दर्शन | Clunky. Would सामान्य कामकाजाच्या दिवसाचे दर्शन or something shorter read better? |
| crowdReasons["Friday travel build-up"] | Friday travel build-up | शुक्रवारच्या प्रवासाची वाढती गर्दी | Natural? Maybe शुक्रवार: प्रवासाची वाढती गर्दी, to match the new Saturday/Sunday labels |
| crowdReasons["Saturday weekend rush"] / ["Sunday weekend rush"] | Saturday weekend rush | शनिवार: आठवडाअखेरची गर्दी | Changed in this review. Is आठवडाअखेर right, or is वीकेंड more common in everyday Marathi? |
| templates.guideDescription | ...and the official portal / listed site (not confirmed as official) ({domain}) | ...आणि यादीतील साइट ({domain}) | Changed to a neutral wording because one template covers both cases. A developer could split it into two keys so that confirmed temples say अधिकृत पोर्टल again (the Hindi and other files have the same problem) |
| templates.cadenceMonthly / cadenceMonthStart | about {months} month(s) ahead | सुमारे {months} महिना/महिने पुढील दर्शनासाठी | महिना/महिने is a stopgap. The best fix is in code (pass a singular/plural form). Is the sentence order natural? |
| templates.cadenceCheck | No confirmed release day or time is published here, on purpose: guessing one could send you to the portal on the wrong day. | खात्री झालेले प्रसिद्धी दिवस किंवा वेळ येथे हेतुपुरस्सर प्रसिद्ध केलेली नाही: अंदाज बांधल्यास ... | Check the gender agreement (दिवस masculine, वेळ feminine; केलेली). "अंदाज बांधल्यास" doesn't say who guesses. Natural? |
| templates.guidePlanner | Open interactive planner | परस्परसंवादी नियोजन उघडा | परस्परसंवादी is heavy. Would a word like "नियोजक उघडा" or "प्लॅनर उघडा" read more naturally? |
| templates.icsReportedDescription | Reported by the press, not yet confirmed by the trust | वृत्तपत्रांत आलेले, ट्रस्टने अजून खात्री दिलेली नाही | Natural? Should it be "माध्यमांत आलेले" (press = media, not only newspapers)? |
| templates.shareNext | Next: {title} for {label} ({verb} {when} IST, {countdown}). | पुढील: {label} साठी {title} ({verb} {when} IST, {countdown}). | With verb = "तपासा" this reads "(तपासा 10:00 AM IST, ...)". Does that read naturally, or should shareVerbCheck be a noun like "तपासणी"? |
| quotaSources["based on TTD’s portal notice for January 2027 homam tickets ..."] | homam tickets | होम तिकिटांसाठी | TTD calls these "होमम". Could होम be read as the English word "home"? Consider होमम तिकिटांसाठी |
| temples.jagannath.darshanTimings | Darshan follows the temple niti, with ritual closures | मंदिराच्या नीती (दैनंदिन विधी क्रम) नुसार | The gloss was added in this review. Check the wording and the "नुसार" spacing |
| temples.jagannath.freeDarshan | needs the Paramanika fee | पारमाणिक शुल्क | Check the Marathi spelling of the temple's "Paramanika" darshan (पारमाणिक / परिमाणिक) |
| temples.padmanabhaswamy.dressCode | ...reaching the heels and no shirt of any kind | ...मुंडू किंवा धोतर घालावे आणि कोणताही शर्ट नाही | The ending "आणि कोणताही शर्ट नाही" is abrupt. Maybe "आणि कोणत्याही प्रकारचा शर्ट घालू नये" |
| temples.padmanabhaswamy.checklist[0] | before you reach East Fort | ईस्ट फोर्टला | Is ईस्ट फोर्ट (the English name in Devanagari) what Marathi readers would expect, or किळक्केकोट्टा / पूर्व किल्ला? |
| temples.somnath.lockerRules | with a free shoe house next to it | मोफत पादत्राणे घर | Unusual phrase. Would "मोफत चप्पल स्टँड" or "पादत्राणे ठेवण्याची मोफत जागा" be clearer? |
| temples.vaishno-devi.* | Shrine Board | श्राइन बोर्ड / श्राइन बोर्डाच्या / श्राइन बोर्डच्या | The case ending varies (बोर्डाच्या vs बोर्डच्या). Choose one. Is "देवस्थान मंडळ" better than श्राइन बोर्ड? |
| temples.golden-temple.officialNote / bookingNotes | SGPC | एसजीपीसीची / एसजीपीसीने (elsewhere SGPC) | Mixed: Devanagari एसजीपीसी in some lines and Latin SGPC in others. Choose one |
| temples.srisailam.officialNote vs dressCode | Andhra Pradesh Endowments portal | धर्मादाय विभाग (officialNote) / एंडोमेंट्स पोर्टल (dressCode) | Two different renderings of the same department. Choose one (the AP department is "देवादाय" in Telugu) |
| temples.guruvayur.dressCode | Shirts, trousers, jeans... | पॅन्ट (elsewhere पँट) | Spelling differs between lines. Choose one |
| temples.tirumala.freeDarshan | Slotted Sarva Darshan (SSD) tokens | स्लॉट असलेले सर्व दर्शन (SSD) टोकन | सर्व दर्शन could be read as "all darshans". It is TTD's name, but would "सर्वदर्शन" or a quoted name be clearer? Same in darshanTimings |
| temples.tirumala.bookingNotes | Arjitha Seva | अर्जित सेवा | TTD's own Devanagari form: अर्जित or आर्जित? |
| temples.kamakhya.nearestAirport | Lokpriya Gopinath Bordoloi International Airport | लोकप्रिय गोपीनाथ बोरदोलोई आंतरराष्ट्रीय विमानतळ | "लोकप्रिय" is part of the name but could read as the adjective "popular". Keep it, or quote it? |
| temples.mahakal.bookingNotes | before the 4:00 AM Bhasma Aarti | पहाटे 4:00 AM च्या | पहाटे and AM together repeat the same meaning. Keep it for clarity, or drop one? |

## Bengali (56 lines)

### Buttons, labels and temple names

| key or path | English | current translation | what to check |
|---|---|---|---|
| bn.trustReported / prefixReported / relForReported | Reported | প্রতিবেদিত | Stiff/bookish. Is "সংবাদে প্রকাশিত" or "খবরে জানানো" more natural as a short badge? |
| bn.timeline19/22/23/24, timelineAria, timelineHead | 19th / 22nd… | 19তম / 22তম… | -তম for dates of the month is unusual; "19 তারিখ" or ১৯শে style may read better |
| bn.timelineStop19, quotaTitles.ttd-arjitha | Arjitha e-Dip | অর্জিত ই-ডিপ / অর্জিত সেবা | TTD's seva is "Arjitha" (আর্জিত?). অর্জিত is an ordinary Bengali word ("earned"). Also is "ই-ডিপ" understandable, or say "লটারি/ড্র"? |
| bn.timelineStop24 | ₹300 SED & Rooms | ₹300 এসইডি ও ঘর | "এসইডি" acronym and "ঘর" for accommodation: OK as a short label? |
| bn.tripKicker | Reverse planner + 1-tap bundle | বিপরীত পরিকল্পনাকারী + 1-ট্যাপ বান্ডল | Literal; a native phrase for "plan backwards from your visit date"? |
| bn.googleCalendar | Google Calendar | Google Calendar (ক্যালেন্ডার) | Redundant gloss (likely added for the script test). Acceptable? |
| bn.stTabVisit | Visit | দর্শন | Tab holds dress code, timings, travel; দর্শন clashes with "darshan". Maybe "যাত্রা" or "যাওয়া"? |
| bn.crowdNote | …labelled in the legend below. | …নিচের ব্যাখ্যায় চিহ্নিত আছে। | Best word for a chart legend (সংকেত-সূচি / নির্দেশিকা)? |
| bn.nearestTrain | Nearest train | নিকটতম ট্রেন | Means nearest railway station; "নিকটতম রেলস্টেশন" (as in travelRail) may be clearer |
| bn.flagship / flagshipShowcase | Flagship / Flagship showcase | প্রধান / প্রধান প্রদর্শনী | Natural? |
| bn.credit / footerReviewed | A Shenick Jain Product | শেনিক জৈনের পণ্য | Owner's required line is "A Shenick Jain Product". Check the Bengali reads right, or whether it should stay in English |
| bn.colBadrinath, festAwait_kedarnathOpening vs names-bn kedarnath-badrinath | Badrinath | বদ্রীনাথ (bn.ts) vs বদরীনাথ (names) | Spelling differs between files; pick one |
| bn.festName_guruvayurUtsavam, festAwait_guruvayurEkadasi vs names-bn guruvayur | Guruvayur | গুরুবায়ুর (bn.ts) vs গুরুভায়ুর (names) | Spelling differs; ভ is "bh", but Malayalam has "v". Pick one |
| bn.festName_makaravilakku vs names-bn sabarimala-makara-2 | Makaravilakku | মকরবিলাক্কু vs মকরবিলক্কু | Spelling differs; pick one |
| bn.festAwait_chithirai | Chithirai Thiruvizha 2027 | চিত্তিরাই উৎসব 2027 | Transliteration of Tamil சித்திரை (চিত্তিরৈ/চিথিরাই?); "Thiruvizha" became "উৎসব". Fine? |
| bn.festAwait_khatuPhalgunMela | Phalgun Lakkhi Mela 2027 | ফাল্গুন লাক্ষী মেলা 2027 | "Lakkhi" (লক্খী?) may read as লাক্ষা (lac). Check the local spelling |
| bn.festAwait_painkuni (fixed) | Painkuni Utsavam 2027 | পৈঙ্কুনি উৎসবম 2027 | Changed from পাঙ্গুনি. Confirm the Bengali spelling of the Malayalam "Painkuni" |
| names-bn quotaTitles.padmanabha-vazhipadu, guruvayur-vazhipadu; forLabels | Vazhipadu | ভাজিপাড়ু | Malayalam വഴിപാട്: ভ (bh) and জ (j) are both off. Maybe "বড়িপাড়ু"? Or explain it as "পূজা-অর্চনা" |
| names-bn golden-temple short/name | Golden Temple | গোল্ডেন টেম্পল | Bengali readers usually say "স্বর্ণমন্দির". Switch? |
| names-bn quotaTitles (puri-rooms, rameswaram-seva, padmanabha-vazhipadu, guruvayur-vazhipadu, siddhivinayak-notice, sgpc-sarai, kamakhya-special, dwarka-seva, bihari-timings) | …check | …পরীক্ষা | পরীক্ষা can read as "test/exam". Would "যাচাই" be better throughout? |
| names-bn forLabels rolling Sansthan slots / rolling official slots | rolling … slots | চলমান … স্লট | "চলমান" for slots that keep opening day by day: natural? |
| names-bn deity sabarimala / bn.motifAyyappa | Lord Ayyappa | আয়াপ্পা | Common Bengali spelling (আয়াপ্পা / আইয়াপ্পা)? |
| bn.pushNotSubscribed (fixed) | Native browser push… | ব্রাউজারের নিজস্ব পুশ… | Is "পুশ" understood, or say "ব্রাউজারের নিজস্ব বিজ্ঞপ্তি"? |
| bn.trustExpected (fixed) | Expected, not confirmed | প্রত্যাশিত, নিশ্চিত নয় | Also used as the time prefix in quota cards (as in English). Check it reads well before a date |
| bn.bkCalPeople | People: {n} | মানুষ: {n} | "লোকসংখ্যা" or "যাত্রী" may be more natural |
| names-bn quotaDetails.ttd-general-seva | …reporting day and time… | উপস্থিতির দিন ও সময় | Does this carry "day you report for volunteer duty"? |

### Temple guide text

| key or path | English | current translation | what to check |
|---|---|---|---|
| temples.*.crowdNotes (about 12 temples) | No official page we could read describes crowd patterns. | ... ভিড়ের ধরন বর্ণনা করা নেই | Is "ভিড়ের ধরন" natural for "crowd patterns", or is "ভিড়ের ধারা / কখন ভিড় হয়" clearer? Repeated on many pages, so worth one decision |
| temples.*.dressCode / idProof etc. (repeated) | No official page we could read gives ... | আমরা যে অফিসিয়াল পাতাগুলি পড়তে পেরেছি, তার কোনোটিতেই ... দেওয়া নেই | Meaning is right; check it reads naturally and is not too long (appears on most temples) |
| temples.jagannath.freeDarshan | ...needs the Paramanika fee. | পরমাণিক শুল্ক | "পরমাণিক" looks close to "পরমাণু" (atom). Odia term is pārimāṇika; would "পারিমাণিক" or "পারমানিক দর্শন শুল্ক" be the form Bengali readers in Puri know? |
| temples.jagannath.freeDarshan | Darshan is free at Sahanamela | সহনমেলায় | Odia is "Sahana Mela"; check Bengali spelling (সাহানমেলা / সহনা মেলা) used by Bengali pilgrims to Puri |
| temples.jagannath.darshanTimings | Darshan follows the temple niti | মন্দিরের নীতি (দৈনিক আচার-অনুষ্ঠান) | Fixed with a gloss; confirm the gloss reads well, or whether Bengali pilgrims to Puri use another word for the daily niti |
| temples.jagannath.summary vs checklist[0] | Non-Hindu visitors | অহিন্দু / অ-হিন্দু | Pick one spelling for consistency |
| temples.golden-temple.lockerRules | follow the shrine's maryada | মন্দিরের মর্যাদা মেনে চলতে | In Bengali "মর্যাদা" usually means dignity; Sikh "maryada" means code of conduct. Also check whether "মন্দির" or "গুরুদ্বার/দরবার সাহিব" is preferred for Harmandir Sahib |
| temples.padmanabhaswamy / guruvayur (several fields) | vazhipadu | ভাজিপাড়ু | Malayalam വഴിപാട് — check the transliteration Bengali readers would recognise (বঝিপাড়ু / ভাড়িপাড়ু / just "নৈবেদ্য সেবা (ভাজিপাড়ু)") |
| temples.vaishno-devi.freeDarshan | free halls at Adhkuwari, Sanjichhat | অধকুঁয়ারি, সাঁঝিছত | Many Bengali pilgrims say "অর্ধকুমারী"; check which form to use |
| temples.vaishno-devi.freeDarshan | first come, first served | আগে এলে আগে পাবেন ভিত্তিতে | Natural, or "যে আগে আসবেন তিনি আগে পাবেন"? |
| temples.vaishno-devi.dressCode | Carry a warm layer. | একটি গরম জামা সঙ্গে রাখুন | Fixed; confirm "গরম জামা" vs "গরম পোশাক" |
| temples.amarnath.dressCode | Plan for cold and rain with warm layers. | গরম স্তরের পোশাক নিন | "স্তরের পোশাক" is slightly literal; maybe "কয়েক স্তর গরম পোশাক" |
| temples.somnath.nearestRail | Veraval | ভেরাবল | Gujarati is વેરાવળ; "ভেরাভল" may be closer. Confirm |
| temples.kashi.crowdNotes | Rangbhari Ekadashi | রঙ্গভরী একাদশী | Check usual Bengali spelling (রংভরী / রঙভরী) |
| temples.srisailam.dressCode vs officialNote | AP Endowments portal | AP এনডাওমেন্টস পোর্টাল vs অন্ধ্রপ্রদেশ দেবোত্তর বিভাগ | Two renderings of the same department; pick one |
| temples.srisailam.officialNote | e-Hundi, Paroksha Seva and e-Donation | ই-হুন্ডি, পরোক্ষ সেবা ও ই-দান | Confirm these match how the AP portal's service names should appear |
| temples.tirumala.bookingNotes | Kalyanotsavam / Unjal / Sahasra Deepalankara | কল্যাণোৎসবম / উঞ্জল / সহস্র দীপালঙ্কার | TTD Telugu is ఊంజల్ సేవ; check ঊঞ্জল vs উঞ্জল and whether সেবা should be added |
| temples.tirumala.crowdNotes | Vaikunta Dwara Darshanam days | বৈকুণ্ঠ দ্বার দর্শনমের দিনগুলি | Natural Bengali would drop the Tamil/Telugu -m ("বৈকুণ্ঠ দ্বার দর্শনের"); decide house style |
| temples.mahakal.nearestRail | Ujjain Junction (UJN) | উজ্জয়িনী জংশন (UJN) | Station's Bengali name: উজ্জয়িনী or উজ্জয়েন/উজ্জৈন? |
| temples.rameswaram.summary | its third corridor Asia's longest | তৃতীয় বারান্দা | "বারান্দা" vs "অলিন্দ/করিডর" for a temple prakaram corridor |
| temples.banke-bihari.bookingNotes | Ignore agents selling "curtain VIP". | “পর্দা ভিআইপি” | Elsewhere "VIP" is left in Latin; pick one |
| temples.kamakhya.bookingNotes | through the link on maakamakhya.org | লিংক | Elsewhere spelled লিঙ্ক; pick one |
| calendarNames["Devuthani Ekadashi"] | Devuthani Ekadashi | দেবুথানি একাদশী | Bengal calendars usually say উত্থান একাদশী / দেবোত্থান একাদশী; consider switching |
| calendarNames["Dussehra"] | Dussehra | দশেরা | Bengali readers may expect বিজয়া দশমী / দশহরা; decide |
| calendarNames["Parsva Ekadashi"] | Parsva Ekadashi | পার্শ্ব একাদশী | Bengal calendars often say পার্শ্ব/পরিবর্তিনী একাদশী; confirm |
| templates.icsPrefixReported / icsReportedDescription / statusPassed | Reported: / Reported by the press | প্রতিবেদিত | Bookish; maybe "খবরে প্রকাশিত" / "সংবাদে জানা গেছে" |
| templates.statusExpectedFixed | Expected — reported/pattern date | সংবাদে প্রকাশিত বা আগের ধারা থেকে অনুমান করা তারিখ | Fixed (old text was nonsense); confirm wording and length for a status line |
| templates.cadenceMonthly / cadenceMonthStart / cadenceDaily | Pattern from recent notices / Daily pattern | ... থেকে দেখা ধারা / প্রতিদিনের ধারা | Fixed; confirm "ধারা" reads as "pattern" here |
| templates.guidePlanner | Open interactive planner | ইন্টারঅ্যাক্টিভ পরিকল্পনাকারী খুলুন | "পরিকল্পনাকারী" means a person who plans; maybe "পরিকল্পনা টুল খুলুন" |
| templates.proseNote | (no English in code; key is unused) | মন্দিরের সারসংক্ষেপ ও বিস্তারিত নোট এখন আপনার ভাষাতেও আছে... | Not used anywhere in src or scripts; no English to compare, so not reviewed for meaning |

