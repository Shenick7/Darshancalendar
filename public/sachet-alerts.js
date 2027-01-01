/* Static temple pages: official NDMA SACHET alerts for this temple's district.
   Shows a notice only when the shared public feed has a matching active alert.
   Never invents a warning. If the feed cannot be read, a small portal link is shown. */
(function () {
  var FEED = 'https://india-intel-worker.darshancalendar.workers.dev/v1/public/sachet'
  var STATUS = 'https://india-intel-worker.darshancalendar.workers.dev/v1/status'
  var PORTAL = 'https://sachet.ndma.gov.in'
  var mount = document.getElementById('sachet-alert')
  if (!mount) return
  var templeId = mount.getAttribute('data-temple-id') || ''

  function unavailable() {
    mount.innerHTML = '<p class="sachet-unavailable"><a href="' + PORTAL + '" target="_blank" rel="noopener noreferrer">Alerts unavailable, check sachet.ndma.gov.in</a></p>'
  }

  function norm(value) {
    return String(value || '')
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/[^a-z0-9]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  }

  function hasPhrase(hay, phrase) {
    var needle = norm(phrase)
    return needle ? (' ' + hay + ' ').indexOf(' ' + needle + ' ') !== -1 : false
  }

  function collect(value, out, depth) {
    if (depth > 6 || value == null) return
    if (typeof value === 'string' || typeof value === 'number') {
      var text = String(value).trim()
      if (text) out.push(text)
      return
    }
    if (Array.isArray(value)) {
      value.forEach(function (item) { collect(item, out, depth + 1) })
      return
    }
    if (typeof value === 'object') {
      Object.keys(value).forEach(function (key) { collect(value[key], out, depth + 1) })
    }
  }

  function first(record, keys) {
    for (var i = 0; i < keys.length; i++) {
      var value = record[keys[i]]
      if (typeof value === 'string' && value.trim()) return value.trim()
      if (typeof value === 'number') return String(value)
    }
    return ''
  }

  function parseTime(value) {
    if (!value) return null
    var ms = Date.parse(value)
    return isNaN(ms) ? null : ms
  }

  function formatIst(value) {
    if (!value) return 'Time not given in the feed'
    var ms = parseTime(value)
    if (ms == null) return /ist/i.test(value) ? value : 'Time not given in the feed'
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(ms)) + ' IST'
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
  }

  function active(record) {
    var status = first(record, ['status', 'alertStatus', 'capStatus'])
    if (/^(cancel|exercise|system|test|draft)$/i.test(status)) return false
    var msg = first(record, ['msgType', 'messageType', 'msg_type'])
    if (/^(cancel|error)$/i.test(msg)) return false
    var expires = parseTime(first(record, ['expires', 'expiresAt', 'expiresUTC', 'expiry', 'validUntil', 'endTime', 'expiresAtUTC']))
    if (expires != null && expires <= Date.now()) return false
    return true
  }

  function matches(alertText, mapping, states) {
    var hay = norm(alertText)
    var names = (mapping.districts || []).concat(mapping.aliases || [])
    for (var i = 0; i < names.length; i++) if (hasPhrase(hay, names[i])) return true
    var aliases = states[mapping.state] || [mapping.state]
    var stateHit = aliases.some(function (name) { return hasPhrase(hay, name) })
    if (!stateHit) return false
    if (/\bdistricts?\b/.test(hay)) return false
    return true
  }

  Promise.all([
    fetch('/sachet-districts.json', { headers: { Accept: 'application/json' } }).then(function (r) { return r.ok ? r.json() : Promise.reject() }),
    fetch(FEED, { headers: { Accept: 'application/json' } }).then(function (r) { return r.ok ? r.json() : Promise.reject() }),
    fetch(STATUS, { headers: { Accept: 'application/json' } }).then(function (r) { return r.ok ? r.json() : null }).catch(function () { return null }),
  ]).then(function (parts) {
    var pack = parts[0]
    var feed = parts[1]
    var status = parts[2]
    if (!feed || (feed.status && feed.status !== 'ok' && feed.status !== 'stale') || !Array.isArray(feed.data)) {
      unavailable()
      return
    }
    if (status && Array.isArray(status.feeds)) {
      var row = status.feeds.filter(function (item) { return item && item.id === 'ndma-sachet' })[0]
      if (row && row.status && row.status !== 'ok' && row.status !== 'stale') {
        unavailable()
        return
      }
      if (row && row.stale) feed.stale = true
    }
    var mapping = (pack.temples || []).filter(function (item) { return item.templeId === templeId })[0]
    if (!mapping) {
      mount.innerHTML = ''
      return
    }
    var alerts = feed.data.filter(function (row) { return row && typeof row === 'object' && active(row) }).map(function (row) {
      var strings = []
      collect(row, strings, 0)
      return {
        raw: row,
        text: strings.join(' '),
        headline: first(row, ['headline', 'title', 'warning', 'warning_message', 'warningMessage', 'message']),
        event: first(row, ['event', 'disasterType', 'disaster_type', 'category', 'type']),
        severity: first(row, ['severity', 'severity_color', 'severityColor', 'level']),
        area: first(row, ['area', 'areaDesc', 'area_description', 'areaDescription', 'districts', 'place']),
        instruction: first(row, ['instruction', 'instructions']),
        issued: first(row, ['sent', 'issued', 'issuedAt', 'effective', 'onset', 'sentUTC', 'issuedAtUTC', 'timeUTC', 'sentIST', 'issuedAtIST']),
        expires: first(row, ['expires', 'expiresAt', 'expiresUTC', 'expiry', 'validUntil', 'endTime', 'expiresAtUTC', 'expiresIST']),
        url: first(row, ['url', 'link', 'capUrl', 'xmlUrl']),
      }
    }).filter(function (alert) { return matches(alert.text, mapping, pack.states || {}) })
    if (!alerts.length) {
      mount.innerHTML = ''
      return
    }
    var stale = feed.stale === true || feed.status === 'stale'
    var fetched = feed.fetchedAtIST || formatIst(feed.fetchedAtUTC)
    var html = '<section class="sachet-alert" aria-live="polite"><p class="sachet-kicker">Official alert for this area</p>'
    html += '<p>Source: NDMA SACHET · Fetched ' + escapeHtml(fetched) + ' · <strong>' + (stale ? 'Stale' : 'Fresh') + '</strong></p>'
    alerts.forEach(function (alert) {
      html += '<article><h2>' + escapeHtml(alert.headline || alert.event || 'Official alert for this area') + '</h2>'
      if (alert.event) html += '<p>Event: ' + escapeHtml(alert.event) + '</p>'
      if (alert.severity) html += '<p>Severity: ' + escapeHtml(alert.severity) + '</p>'
      if (alert.area) html += '<p>Area: ' + escapeHtml(alert.area) + '</p>'
      if (alert.instruction) html += '<p>Official instruction: ' + escapeHtml(alert.instruction) + '</p>'
      html += '<p>Issued ' + escapeHtml(formatIst(alert.issued)) + ' · Expires ' + escapeHtml(formatIst(alert.expires)) + '</p>'
      if (alert.url && /^https:\/\//.test(alert.url)) html += '<p><a href="' + escapeHtml(alert.url) + '" target="_blank" rel="noopener noreferrer">Open this alert ↗</a></p>'
      html += '</article>'
    })
    html += '<p><a href="' + PORTAL + '" target="_blank" rel="noopener noreferrer">NDMA SACHET ↗</a></p></section>'
    mount.innerHTML = html
  }).catch(unavailable)
})()
