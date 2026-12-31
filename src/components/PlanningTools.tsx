import { useState, type ReactNode } from 'react'
import { TEMPLES } from '../data/temples'
import { displayTempleName, intlTag, quotaTitle, templeProse, type I18nProps } from '../i18n'
import { upcomingForTemple } from '../lib/quota'
import { formatIstDateTime } from '../lib/ist'
import { budget, calendarDay, score, type Entry } from '../lib/planning'
import '../styles/planning.css'

const labels = {
  en: [
    'Trip budget · group totals in ₹',
    'People',
    'Travel',
    'Stay',
    'Food',
    'Darshan',
    'Total',
    'Per person',
    'Compare temples',
    'Missed a booking?',
    'My quota accuracy',
    'Save prediction',
    'Actual opening date (IST)',
    'Dates matched',
    'Only dates you enter on this device count. Check the official notice first.',
    'No dated prediction. Check the temple page.',
    'Changes are temporary. Storage unavailable.',
  ],
  hi: [
    'यात्रा बजट · समूह खर्च ₹',
    'यात्री',
    'यात्रा',
    'आवास',
    'भोजन',
    'दर्शन',
    'कुल',
    'प्रति व्यक्ति',
    'मंदिरों की तुलना',
    'बुकिंग छूट गई?',
    'मेरे कोटा अनुमान',
    'अनुमान सहेजें',
    'वास्तविक तारीख (IST)',
    'मिली तारीखें',
    'केवल इस डिवाइस पर दर्ज तारीखें गिनी जाती हैं। पहले आधिकारिक सूचना देखें।',
    'अनुमान उपलब्ध नहीं। मंदिर का पृष्ठ देखें।',
    'बदलाव सहेजे नहीं जा सके।',
  ],
  ta: [
    'குழுவின் பயணச் செலவு ₹',
    'பயணிகள்',
    'பயணம்',
    'தங்குமிடம்',
    'உணவு',
    'தரிசனம்',
    'மொத்தம்',
    'ஒருவருக்கு',
    'கோயில்களை ஒப்பிடுக',
    'முன்பதிவைத் தவறவிட்டீர்களா?',
    'என் கணிப்புகள்',
    'கணிப்பைச் சேமி',
    'திறந்த தேதி (IST)',
    'பொருந்திய தேதிகள்',
    'இந்தச் சாதனத்தில் நீங்கள் பதிவிட்ட தேதிகள் மட்டுமே. அதிகாரப்பூர்வ அறிவிப்பைச் சரிபார்க்கவும்.',
    'கணிப்பு இல்லை. கோயில் பக்கத்தைப் பார்க்கவும்.',
    'சேமிக்க முடியவில்லை.',
  ],
  te: [
    'బృందం మొత్తం ఖర్చు ₹',
    'యాత్రికులు',
    'ప్రయాణం',
    'వసతి',
    'భోజనం',
    'దర్శనం',
    'మొత్తం',
    'ఒక్కరికి',
    'ఆలయాలను పోల్చండి',
    'బుకింగ్ తప్పిందా?',
    'నా అంచనాలు',
    'అంచనా దాచండి',
    'తెరచిన తేదీ (IST)',
    'సరిపోలిన తేదీలు',
    'ఈ పరికరంలో నమోదు చేసిన తేదీలు మాత్రమే. అధికారిక ప్రకటన చూడండి.',
    'అంచనా లేదు. ఆలయ పేజీ చూడండి.',
    'మార్పులు దాచలేము.',
  ],
  kn: [
    'ಗುಂಪಿನ ಒಟ್ಟು ವೆಚ್ಚ ₹',
    'ಯಾತ್ರಿಕರು',
    'ಪ್ರಯಾಣ',
    'ವಸತಿ',
    'ಊಟ',
    'ದರ್ಶನ',
    'ಒಟ್ಟು',
    'ಒಬ್ಬರಿಗೆ',
    'ದೇವಾಲಯಗಳ ಹೋಲಿಕೆ',
    'ಬುಕಿಂಗ್ ತಪ್ಪಿತೇ?',
    'ನನ್ನ ಅಂದಾಜುಗಳು',
    'ಅಂದಾಜು ಉಳಿಸಿ',
    'ತೆರೆದ ದಿನಾಂಕ (IST)',
    'ಹೊಂದಿದ ದಿನಾಂಕಗಳು',
    'ಈ ಸಾಧನದಲ್ಲಿ ನಮೂದಿಸಿದ ದಿನಾಂಕಗಳು ಮಾತ್ರ. ಅಧಿಕೃತ ಪ್ರಕಟಣೆ ಪರಿಶೀಲಿಸಿ.',
    'ಅಂದಾಜಿಲ್ಲ. ದೇವಾಲಯದ ಪುಟ ನೋಡಿ.',
    'ಉಳಿಸಲು ಆಗಲಿಲ್ಲ.',
  ],
  mr: [
    'गटाचा प्रवास खर्च ₹',
    'प्रवासी',
    'प्रवास',
    'निवास',
    'भोजन',
    'दर्शन',
    'एकूण',
    'प्रति व्यक्ती',
    'मंदिरांची तुलना',
    'बुकिंग चुकले?',
    'माझे अंदाज',
    'अंदाज जतन करा',
    'प्रत्यक्ष तारीख (IST)',
    'जुळलेल्या तारखा',
    'या उपकरणावर नोंदवलेल्या तारखाच मोजल्या जातात. अधिकृत सूचना तपासा.',
    'अंदाज नाही. मंदिराचे पान पाहा.',
    'बदल जतन झाले नाहीत.',
  ],
  bn: [
    'দলের মোট খরচ ₹',
    'যাত্রী',
    'যাতায়াত',
    'থাকা',
    'খাবার',
    'দর্শন',
    'মোট',
    'জনপ্রতি',
    'মন্দিরের তুলনা',
    'বুকিং মিস করেছেন?',
    'আমার অনুমান',
    'অনুমান রাখুন',
    'খোলার তারিখ (IST)',
    'মিলে যাওয়া তারিখ',
    'শুধু এই ডিভাইসে লেখা তারিখ গণনা হয়। সরকারি বিজ্ঞপ্তি দেখুন।',
    'অনুমান নেই। মন্দিরের পাতা দেখুন।',
    'সংরক্ষণ করা যায়নি।',
  ],
}

const key = 'darshan.predictions.v1'
function readEntries(): Entry[] {
  try {
    const data = JSON.parse(localStorage.getItem(key) || '[]')
    return data.filter(
      (e: Entry) =>
        e &&
        TEMPLES.some((t) => t.id === e.temple) &&
        [e.rule, e.title, e.expected, e.actual].every((v) => typeof v === 'string'),
    )
  } catch {
    return []
  }
}

type Props = I18nProps & { now: Date; children: ReactNode; onOpenTemple: (id: string) => void }
export function PlanningTools({ now, children, locale, t, onOpenTemple }: Props) {
  const [
    budgetTitle,
    people,
    travel,
    stay,
    food,
    darshan,
    totalLabel,
    perPerson,
    compare,
    missed,
    accuracy,
    saveLabel,
    actualLabel,
    matched,
    explanation,
    noPrediction,
    storageError,
  ] = labels[locale]
  const fields = [people, travel, stay, food, darshan]
  const [inputs, setInputs] = useState(['1', '', '', '', ''])
  const [pair, setPair] = useState([TEMPLES[0], TEMPLES[1]])
  const [selected, setSelected] = useState(TEMPLES[0])
  const [entries, setEntries] = useState(readEntries)
  const [failed, setFailed] = useState(false)
  function save(next: Entry[]) {
    setEntries(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
      setFailed(false)
    } catch {
      setFailed(true)
    }
  }
  const money = new Intl.NumberFormat(intlTag(locale), {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  })
  const result = budget(inputs)
  const today = calendarDay(now)
  const { hits, total } = score(entries, today)
  const options = TEMPLES.map((a) => (
    <option key={a.id} value={a.id}>
      {displayTempleName(locale, a).short}
    </option>
  ))
  const find = (id: string) => TEMPLES.find((a) => a.id === id)!
  const openings = upcomingForTemple(selected, now).filter(
    (q) => q.kind === 'expected-quota' && q.opensAt > now,
  )
  const picker = (label: string) => (
    <select aria-label={label} value={selected.id} onChange={(e) => setSelected(find(e.target.value))}>
      {options}
    </select>
  )
  return (
    <div className="planning panel">
      <details>
        <summary>{t('checkerTitle')}</summary>
        {children}
      </details>
      <details>
        <summary>{budgetTitle}</summary>
        <div className="planning-grid">
          {inputs.map((value, i) => (
            <label key={i}>
              {fields[i]}
              <input
                type="number"
                min={i ? 0 : 1}
                max={i ? 1e9 : 1000}
                step={i ? 'any' : 1}
                placeholder="0"
                value={value}
                onChange={(e) => setInputs(inputs.map((v, j) => (i === j ? e.target.value : v)))}
              />
            </label>
          ))}
        </div>
        <p>
          <output>
            {result
              ? totalLabel +
                ' ' +
                money.format(result.total) +
                ' · ' +
                perPerson +
                ' ' +
                money.format(result.each)
              : '—'}
          </output>
        </p>
        <button className="btn secondary" onClick={() => setInputs(['1', '', '', '', ''])}>
          {t('clear')}
        </button>
      </details>
      <details>
        <summary>{compare}</summary>
        <div className="planning-grid">
          {pair.map((a, i) => (
            <div key={i}>
              <select
                aria-label={compare + ' ' + (i + 1)}
                value={a.id}
                onChange={(e) => {
                  const next = find(e.target.value)
                  setPair(
                    next === pair[1 - i] ? [...pair].reverse() : pair.map((v, j) => (i === j ? next : v)),
                  )
                }}
              >
                {options}
              </select>
              <p>{displayTempleName(locale, a).place}</p>
              {(['darshanTimings', 'freeDarshan', 'crowdNotes', 'dressCode'] as const).map((field, j) => (
                <div key={field}>
                  <strong>
                    {t((['darshanTimings', 'freeNotes', 'crowdTitle', 'dressCode'] as const)[j])}
                  </strong>
                  <p>{templeProse(locale, a, field)}</p>
                </div>
              ))}
              <button className="btn secondary" onClick={() => onOpenTemple(a.id)}>
                {t('openPlanner')}
              </button>
            </div>
          ))}
        </div>
      </details>
      <details>
        <summary>{missed}</summary>
        {picker(missed)}
        <h3>{t('freeNotes')}</h3>
        <p>{templeProse(locale, selected, 'freeDarshan')}</p>
        <p>{templeProse(locale, selected, 'bookingNotes')}</p>
        {openings.map((q) => (
          <p key={q.ruleId}>
            {quotaTitle(locale, q.ruleId) ?? q.title} · {t('expected')}{' '}
            {formatIstDateTime(q.opensAt, intlTag(locale))} IST
          </p>
        ))}
        {!openings.length && <p>{noPrediction}</p>}
        <button className="btn" onClick={() => onOpenTemple(selected.id)}>
          {t('openPlanner')}
        </button>
      </details>
      <details>
        <summary>{accuracy}</summary>
        <p>{explanation}</p>
        <strong aria-live="polite">
          {matched} · {hits}/{total} {total ? '(' + Math.round((hits * 100) / total) + '%)' : ''}
        </strong>
        {failed && <p role="alert">{storageError}</p>}
        {entries.map((e, i) => (
          <article key={e.temple + e.rule + e.expected}>
            <strong>
              {displayTempleName(locale, find(e.temple)).short} · {quotaTitle(locale, e.rule) ?? e.title}
            </strong>
            <p>
              {t('expected')} {e.expected} IST
            </p>
            <label>
              {actualLabel}
              <input
                type="date"
                max={today}
                value={e.actual}
                onChange={(event) => {
                  const actual = event.target.value
                  if (actual <= today) save(entries.map((v, j) => (i === j ? { ...v, actual } : v)))
                }}
              />
            </label>
            <button className="btn secondary" onClick={() => save(entries.filter((_, j) => i !== j))}>
              {t('clear')}
            </button>
          </article>
        ))}
        {picker(accuracy)}
        {!openings.length && <p>{noPrediction}</p>}
        {openings.map((q) => {
          const expected = calendarDay(q.opensAt)
          const exists = entries.some(
            (e) => e.temple === selected.id && e.rule === q.ruleId && e.expected === expected,
          )
          return (
            <article key={q.ruleId}>
              {quotaTitle(locale, q.ruleId) ?? q.title} · {t('expected')} {expected} IST
              <button
                disabled={exists}
                className="btn secondary"
                onClick={() =>
                  save([
                    ...entries,
                    { temple: selected.id, rule: q.ruleId, title: q.title, expected, actual: '' },
                  ])
                }
              >
                {exists ? '✓ ' : ''}
                {saveLabel}
              </button>
            </article>
          )
        })}
      </details>
    </div>
  )
}
