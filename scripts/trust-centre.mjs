import { GUIDE_SECTIONS } from '../src/data/guides/types.ts'
import { daysSince, STALE_AFTER_DAYS } from '../src/data/sources.ts'
import { citation } from '../src/lib/guideEvidence.ts'
import { MORE_FREE_TOOLS } from './more-free-tools.mjs'
import snapshot from './guide-checks.json' with { type: 'json' }

// Entries withdrawn in PR 69. Keep this history separate from current coverage.
export const withdrawals = {
  sabarimala: 17, jagannath: 20, kamakhya: 6, 'khatu-shyam': 2, dwarka: 1,
  dilwara: 29, lodurva: 1, pavapuri: 48, 'rajgir-kundalpur': 8,
  shravanabelagola: 48, muktagiri: 39,
}

export function guideStats(guide, now, results = snapshot.results) {
  const refs = new Map()
  let entries = 0
  for (const section of guide.sections) {
    for (const item of [...section.paras ?? [], ...section.points ?? [], ...section.faq ?? []]) {
      entries++
      for (const i of item.src) {
        const source = citation(section.sources[i])
        if (!source) throw new Error('Invalid citation in ' + guide.templeId)
        const key = source.url.split('#')[0]
        if (refs.has(key) && refs.get(key).checkedOn <= source.checkedOn) continue
        const status = results[key] ?? 'unchecked'
        refs.set(key, { ...source, status, overdue: daysSince(source.checkedOn, now) > STALE_AFTER_DAYS })
      }
    }
  }
  const sources = [...refs.values()].sort((a,b) => a.checkedOn.localeCompare(b.checkedOn))
  return {
    entries, sources,
    overdue: sources.filter(s => s.overdue).length,
    loaded: sources.filter(s => s.status === '200').length,
    unchecked: sources.filter(s => s.status === 'unchecked').length,
    missing: GUIDE_SECTIONS.filter(topic => !guide.sections.some(sec => sec.id === topic.id)),
  }
}

export function trustCentre({temples, guides, now, head, escapeHtml: esc, checkedLabel: date}) {
  const rows = temples.map(temple => {
    const guide = guides.find(g => g.templeId === temple.id)
    return { temple, guide, ...guideStats(guide, now) }
  }).sort((a,b) => a.temple.shortName.localeCompare(b.temple.shortName, 'en'))
  const unique = new Map(rows.flatMap(r => r.sources.map(s => [s.url.split('#')[0], s.status])))
  const loaded = [...unique.values()].filter(status => status === '200').length
  const records = rows.map(({temple, guide, entries, sources, overdue, loaded, unchecked, missing}) => {
    const {id} = temple
    const withdrawn = withdrawals[id]
    const failed = sources.length - loaded - unchecked
    const flags = [overdue && 'overdue', failed && 'retry', unchecked && 'unchecked', withdrawn && 'changed', temple.domainUnconfirmed && 'uncertain'].filter(Boolean)
    const keywords = [temple.name, temple.shortName, temple.city, temple.state, ...temple.aliases ?? []].join(' ')
    const sourceRows = sources.map(s => {
      const outcome = s.status === '200' ? 'Loaded' : s.status === 'unchecked' ? 'Not checked' : s.status === 'transfer failed' ? 'Transfer failed' : 'HTTP ' + s.status
      return `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)} ↗</a>
        <small>${esc(s.host)} · ${s.publisher} · Reviewed ${s.reviewed}${s.overdue ? ' · Overdue' : ''} · ${esc(outcome)}</small></li>`
    }).join('')
    return `<details class="record" id="${esc(id)}" data-find="${esc(keywords)}" data-flags="${flags.join(' ')}">
      <summary><span><b>${esc(temple.shortName)}</b><small>${esc(temple.city)}, ${esc(temple.state)}</small></span>
      <span>${guide.sections.length} topics<small>${entries} entries</small></span>
      <span>${loaded}/${sources.length} loaded<small>${overdue ? overdue + ' overdue' : 'Oldest review · ' + (sources[0]?.reviewed ?? 'Unknown')}</small></span></summary>
      <div class="inside">
      ${temple.domainUnconfirmed ? '<p class="caution">Website ownership unconfirmed. Do not send payments or ID through the listed site.</p>' : ''}
      <a href="/temple/${id}/#guide">Read the guide and suggest corrections →</a>
      <h3>Guide coverage</h3>
      <p>${missing.length ? 'No dedicated section for ' + missing.map(m => esc(m.title.toLowerCase())).join(', ') + '.' : 'All guide topics have a dedicated section.'}</p>
      <h3>Editorial history</h3>
      <p>${withdrawn ? '31 Dec 2026 · Withheld ' + withdrawn + (withdrawn === 1 ? ' entry' : ' entries') + ' after a citation returned repeated 404s or the publisher could not be confirmed. <a href="https://github.com/Shenick7/Darshancalendar/pull/69">Review the changes</a>' : 'No withdrawals recorded in the 31 Dec 2026 audit.'}</p>
      <h3>Sources</h3><p>${overdue} overdue · ${failed} failed to load · ${unchecked} without a recorded check</p>
      <ul>${sourceRows}</ul></div></details>`
  }).join('\n')
  return `${head}
  <body class="trust"><header><a href="/">← Darshan Slot</a> · <a href="/temples/">Temple guides</a></header>
  <main><p class="kicker">Editorial transparency</p><h1>Trust Centre</h1>
  <p>See what each English guide covers, when its sources were reviewed and which pages our checker could reach.</p>
  <div class="metrics"><div><strong>${rows.length}</strong>Temple guides</div><div><strong>${loaded}/${unique.size}</strong>Sources loaded</div><div><strong>${rows.filter(r => r.overdue).length}</strong>Guides overdue</div></div>
  <p class="meta">Link check · ${date(snapshot.date)} &nbsp; / &nbsp; Review status · ${date(now.toLocaleDateString('en-CA', {timeZone:'Asia/Kolkata'}))}</p>
  <details class="method"><summary>How to read these figures</summary>
  <p>Coverage counts dedicated sections from ${GUIDE_SECTIONS.length} possible topics. Some topics, such as a hill climb, only apply to certain temples. A missing topic does not mean a facility is absent.</p>
  <p>The link check counts distinct guide URLs that returned HTTP 200, including redirects. A page can load with inaccurate content. A failed request can reflect a temporary outage or automated access restrictions. New sources without a result are marked separately.</p>
  <p>A guide is overdue if any cited page was last reviewed more than ${STALE_AFTER_DAYS} days before the displayed review status date. We use the oldest recorded review for repeated URLs. Automatic checks never reset the editorial date.</p>
  <p>Correction history starts with the <a href="https://github.com/Shenick7/Darshancalendar/pull/69">31 Dec audit</a>. Each section of a guide links to a public GitHub draft. Leave out personal information.</p></details>
  <div class="filters" hidden><label>Find a temple<input id="find" type="search" placeholder="Temple, town or state"></label>
  <label>Show<select id="filter"><option value="">All guides</option><option value="retry">Source failed to load</option><option value="overdue">Overdue review</option><option value="unchecked">Unchecked source</option><option value="changed">Entries withdrawn</option><option value="uncertain">Website unconfirmed</option></select></label></div>
  <p id="count" role="status"></p>${records}</main>
  <footer><a href="/">Return to Darshan Slot</a>${MORE_FREE_TOOLS}</footer><script src="/trust.js" defer></script></body></html>`
}
