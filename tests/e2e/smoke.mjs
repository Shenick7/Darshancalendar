// Browser end-to-end checks against the production build (npm run build first).
// Needs a Chromium binary: CHROME_PATH=/path/to/chrome npm run test:e2e
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { chromium } from 'playwright-core'
import { startServer } from './serve.mjs'

const require = createRequire(import.meta.url)
const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8')
const PORT = 4321
const BASE = `http://127.0.0.1:${PORT}`
const executablePath = process.env.CHROME_PATH
if (!executablePath) {
  console.error('Set CHROME_PATH to a Chromium or Chrome binary.')
  process.exit(2)
}

const server = await startServer(PORT)
const browser = await chromium.launch({
  executablePath,
  args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', ...(process.env.CHROME_ARGS?.split(' ') ?? [])],
})
const results = []
async function check(name, fn) {
  try {
    await fn()
    results.push({ name, ok: true })
    console.log(`✓ ${name}`)
  } catch (error) {
    results.push({ name, ok: false, error: String(error?.message ?? error) })
    console.log(`✗ ${name}\n    ${String(error?.message ?? error).split('\n')[0]}`)
  }
}
function assert(condition, message) {
  if (!condition) throw new Error(message)
}

async function openPage(path, { width = 390, height = 844, js = true, timezoneId = 'Asia/Kolkata' } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, javaScriptEnabled: js, timezoneId, serviceWorkers: 'block' })
  const page = await context.newPage()
  const errors = []
  page.on('console', (msg) => msg.type() === 'error' && !/fonts\.(googleapis|gstatic)/.test(msg.text()) && errors.push(msg.text()))
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`))
  await page.goto(BASE + path, { waitUntil: 'load' })
  await page.waitForTimeout(400)
  return { page, context, errors }
}

async function axe(page) {
  await page.evaluate(axeSource) // CDP evaluation is not subject to the page CSP
  const violations = await page.evaluate(async () => (await window.axe.run(document)).violations)
  return violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id} (${v.nodes.length}): ${v.nodes.slice(0, 3).map((n) => n.target.join(' ') + ' ' + (n.any[0]?.message ?? '')).join(' ; ')}`)
}

await check('home: no JS errors and no horizontal overflow at 390, 768 and 1440 px', async () => {
  for (const width of [390, 768, 1440]) {
    const { page, context, errors } = await openPage('/', { width })
    await page.locator('.app-nav').first().waitFor()
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    assert(errors.length === 0, `console errors at ${width}px: ${errors.join(' | ')}`)
    assert(overflow <= 0, `horizontal overflow of ${overflow}px at ${width}px`)
    await context.close()
  }
})

await check('home: readable without JavaScript (crawler view)', async () => {
  const html = await (await fetch(`${BASE}/`)).text()
  assert(!html.includes('<div id="root"></div>'), 'root is still empty')
  for (const text of ['Temple guides', 'Tirumala', 'href="/temple/kashi/"', 'not a government or temple-trust platform']) {
    assert(html.includes(text), `missing "${text}" in raw HTML`)
  }
  const { page, context } = await openPage('/', { js: false })
  assert((await page.locator('h1').innerText()) === 'Darshan Slot', 'no h1 without JS')
  await context.close()
})

await check('home: security headers are served', async () => {
  const res = await fetch(`${BASE}/`)
  for (const header of ['content-security-policy', 'x-content-type-options', 'referrer-policy', 'x-frame-options', 'permissions-policy']) {
    assert(res.headers.get(header), `missing ${header}`)
  }
})

await check('keyboard: first Tab lands on the skip link, which moves focus to main', async () => {
  const { page, context } = await openPage('/', { width: 1440, height: 900 })
  await page.keyboard.press('Tab')
  assert((await page.evaluate(() => document.activeElement?.textContent)) === 'Skip to main content', 'skip link not first')
  await page.keyboard.press('Enter')
  assert((await page.evaluate(() => location.hash)) === '#main', 'skip link did not go to #main')
  await context.close()
})

await check('opening calendar: 30 days, only confirmed dates on a day, filters and undated lists', async () => {
  const { page, context, errors } = await openPage('/#/calendar')
  const cal = page.locator('#calendar')
  await cal.getByRole('heading', { name: 'Booking openings calendar' }).waitFor()
  const windowDays = await cal.locator('.opening-grid td > .day-plain, .opening-grid td > .day-btn').count()
  assert(windowDays === 30, `expected 30 window days, got ${windowDays}`)
  const badges = await cal.locator('.release-row .trust').allInnerTexts()
  assert(badges.every((b) => /Confirmed/.test(b)), 'a date not confirmed by the temple was placed on a day')
  const dayButtons = cal.locator('button.day-btn')
  if ((await dayButtons.count()) > 0) {
    await dayButtons.first().click()
    assert((await dayButtons.first().getAttribute('aria-pressed')) === 'true', 'day not selected')
    assert((await cal.locator('.release-day').count()) === 1, 'selected day did not filter the list')
  } else {
    assert(await cal.getByText('No temple has published an opening date').isVisible(), 'empty confirmed state missing')
  }
  await cal.getByLabel('Temple').selectOption('tirumala')
  const tirumala = (await cal.locator('.release-row').count()) + (await cal.locator('.opening-list li').count())
  assert(tirumala >= 8, `Tirumala openings missing (${tirumala})`)
  await cal.getByLabel('Temple').selectOption('ayodhya')
  await cal.locator('details.awaiting summary').click()
  assert(await cal.locator('details.awaiting li').first().isVisible(), 'no undated entry for Ayodhya')
  assert(errors.length === 0, errors.join(' | '))
  await context.close()
})

await check('festival calendar: home shows the next 3 with a status word, full page filters and lists undated festivals', async () => {
  const { page, context, errors } = await openPage('/')
  const fest = page.locator('#festivals')
  await fest.scrollIntoViewIfNeeded()
  const rows = fest.locator('.fest-row')
  const count = await rows.count()
  assert(count > 0 && count <= 3, `expected 1 to 3 festivals on home, got ${count}`)
  const badges = await rows.locator('.trust').allInnerTexts()
  assert(badges.every((b) => /Expected|Reported/.test(b)), `festival status without words: ${badges.join(', ')}`)
  await fest.getByRole('link', { name: /See all festivals/ }).click()
  await page.waitForURL(/\/festivals\/$/)
  const select = page.getByLabel('Show festivals at')
  await select.waitFor()
  await select.selectOption('ayodhya')
  assert(await page.getByRole('heading', { name: 'Ram Navami', exact: true }).isVisible(), 'Ram Navami missing for Ayodhya')
  assert(!(await page.getByRole('heading', { name: 'Rath Yatra', exact: true }).isVisible()), 'filter did not hide other temples')
  await select.selectOption('tirumala')
  assert(await page.getByText(/Salakatla Brahmotsavam 2027/).isVisible(), 'Tirumala undated list missing')
  assert(errors.length === 0, errors.join(' | '))
  await context.close()
})

await check('time zones: a viewer in New York still sees 10:00 am IST openings', async () => {
  const { page, context } = await openPage('/', { timezoneId: 'America/New_York' })
  const cal = page.locator('#calendar')
  await cal.getByLabel('Temple').selectOption('tirumala')
  const times = await cal.locator('.release-time strong').allInnerTexts()
  assert(times.some((t) => /^10:00\s?am$/i.test(t.trim())), `unexpected times: ${times.join(', ')}`)
  await context.close()
})

await check('pilgrimage planner: add, persist on reload, share link restores the plan', async () => {
  // The trip planner lives on My Yatra; a temple's Visit tab only adds to it.
  const { page, context, errors } = await openPage('/#/yatra')
  const planner = page.locator('#pilgrimage')
  await planner.getByLabel('Temple').selectOption('tirumala')
  const date = await planner.getByLabel('Visit date').getAttribute('min')
  const [y, m] = date.split('-').map(Number)
  const visit = `${m + 4 > 12 ? y + 1 : y}-${String(((m + 3) % 12) + 1).padStart(2, '0')}-10`
  await planner.getByLabel('Visit date').fill(visit)
  await planner.getByRole('button', { name: 'Add to plan' }).click()
  await planner.getByLabel('Senior citizens').fill('1')
  assert(await planner.getByText('When to book').first().isVisible(), 'itinerary did not render')
  assert((await planner.locator('.booking-steps li').count()) >= 8, 'expected all Tirumala booking steps')
  assert(await planner.getByText(/Senior citizens: Senior Citizens/).isVisible(), 'senior note missing')
  await page.reload()
  assert((await page.locator('#pilgrimage .itinerary-stop').count()) === 1, 'plan not saved on reload')
  assert(await planner.getByRole('link', { name: /IRCTC · irctc\.co\.in/ }).isVisible(), 'official train link missing on the leg')
  const encoded = await page.evaluate(() => {
    const raw = localStorage.getItem('darshanslot:pilgrimage:v1')
    return btoa(raw).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  })
  const fresh = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Kolkata' })
  const shared = await fresh.newPage()
  await shared.goto(`${BASE}/#/yatra?trip=${encoded}`)
  await shared.locator('#pilgrimage .itinerary-stop').first().waitFor()
  assert(errors.length === 0, errors.join(' | '))
  await fresh.close()
  await context.close()
})

await check('devotee home: one search box finds a temple, next openings show IST, dress drawings are sourced', async () => {
  const { page, context, errors } = await openPage('/')
  const finder = page.getByRole('searchbox', { name: 'Which temple are you visiting?' })
  await finder.fill('guruv')
  await page.locator('.finder-results').getByRole('button', { name: /Guruvayur/ }).click()
  const sheet = page.getByRole('dialog')
  // Dress, first visit and before-you-go live on the sheet's Visit tab.
  await sheet.getByRole('tab', { name: 'Visit' }).click()
  await sheet.getByRole('heading', { name: 'What to wear' }).waitFor()
  assert((await sheet.locator('svg.dress-fig').count()) === 2, 'expected two dress drawings in the sheet')
  assert(await sheet.getByText(/Kerala Tourism, Government of Kerala, checked/).isVisible(), 'dress source missing')
  assert(await sheet.getByRole('heading', { name: 'Before you go' }).isVisible(), 'before-you-go missing')
  await sheet.getByRole('button', { name: 'Close' }).click()
  const cards = page.locator('.next-card')
  assert((await cards.count()) === 3, `expected 3 next openings, got ${await cards.count()}`)
  const when = await cards.first().locator('.next-when strong').innerText()
  assert(/IST$/.test(when.trim()), `opening time not in IST: ${when}`)
  assert((await page.locator('#wear .dress-card').count()) === 3, 'expected three dress cards on home')
  // A temple with no checked rule gets no drawing and no open/closed guess.
  await finder.fill('sabarimala')
  await page.locator('.finder-results').getByRole('button', { name: /Sabarimala/ }).click()
  assert((await page.getByRole('dialog').locator('svg.dress-fig').count()) === 0, 'unexpected drawing for Sabarimala')
  assert(await page.getByRole('dialog').getByText(/No checked timetable yet/).isVisible(), 'missing honest timetable line')
  assert(errors.length === 0, errors.join(' | '))
  await context.close()
})

await check('today at a glance: Dwarkadhish follows its published timetable in IST', async () => {
  const { page, context } = await openPage('/?temple=dwarka', { timezoneId: 'America/New_York' })
  const line = await page.getByRole('dialog').locator('.glance-line').innerText()
  assert(/^(● Open now, until|○ Closed now\. Opens)/.test(line.trim()), `unexpected glance line: ${line}`)
  assert(/IST$/.test(line.trim()), `glance time not in IST: ${line}`)
  await context.close()
})

await check('language: one dropdown, each language in its own script, remembered after reload', async () => {
  const { page, context, errors } = await openPage('/')
  const select = page.getByLabel('Language')
  assert((await select.locator('option').count()) === 7, 'expected 7 languages')
  assert((await select.locator('option[value="ta"]').innerText()).trim() === 'தமிழ்', 'Tamil not in its own script')
  await select.selectOption('ta')
  await page.waitForFunction(() => document.documentElement.lang === 'ta')
  await page.locator('#finder-title').filter({ hasText: 'எந்தக் கோயிலுக்குச்' }).waitFor()
  await page.reload()
  assert((await page.locator('#lang-select').inputValue()) === 'ta', 'choice not remembered')
  assert(errors.length === 0, errors.join(' | '))
  await context.close()
})

await check('temple guide: static page works without JavaScript and links to the official portal', async () => {
  const { page, context } = await openPage('/temple/tirumala/', { js: false })
  assert((await page.locator('h1').innerText()).includes('Tirumala'), 'missing h1')
  const hrefs = await page.locator('a[href^="https://ttdevasthanams.ap.gov.in"]').count()
  assert(hrefs > 0, 'no link to the official TTD portal')
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  assert(overflow <= 0, `overflow ${overflow}px`)
  await context.close()
})

await check('navigation: every internal link resolves (no 404s)', async () => {
  const pages = ['/', '/temples/', '/temple/tirumala/', '/temple/sabarimala/']
  const seen = new Set()
  for (const path of pages) {
    const html = await (await fetch(BASE + path)).text()
    for (const [, href] of html.matchAll(/href="(\/[^"#?]*)/g)) seen.add(href)
  }
  for (const href of seen) {
    const res = await fetch(BASE + href, { redirect: 'follow' })
    assert(res.status === 200, `${href} → ${res.status}`)
  }
})

await check('donate and prasad: only the trust’s own pages, a scam warning, and no axe issues', async () => {
  const { page, context, errors } = await openPage('/')
  const finder = page.getByRole('searchbox', { name: 'Which temple are you visiting?' })
  await finder.fill('somnath')
  await page.locator('.finder-results').getByRole('button', { name: /Somnath/ }).first().click()
  const sheet = page.getByRole('dialog')
  await sheet.getByRole('tab', { name: 'Book' }).click()
  const panel = sheet.locator('section.giving')
  await panel.getByRole('heading', { name: 'Donate and prasad' }).waitFor()
  const hrefs = await panel.locator('a[href]').evaluateAll((links) => links.map((a) => a.getAttribute('href')))
  assert(hrefs.length >= 2, 'expected donation and prasad links')
  for (const href of hrefs) assert(new URL(href).hostname.endsWith('somnath.org'), `outside link ${href}`)
  assert(await panel.getByText(/Never pay to a UPI ID/).isVisible(), 'scam warning missing')
  await panel.getByRole('button', { name: 'Got a link? Check it below' }).click()
  await page.waitForTimeout(300)
  assert(await page.evaluate(() => document.activeElement?.closest('#verify-site') !== null), 'checker not focused')
  const violations = (await axe(page)).filter((v) => !v.startsWith('color-contrast') || v.includes('giving'))
  assert(violations.length === 0, violations.join(', '))
  // Temple photos load from Wikimedia, which some test machines cannot reach.
  const real = errors.filter((e) => !/ERR_TUNNEL_CONNECTION_FAILED|ERR_NAME_NOT_RESOLVED/.test(e))
  assert(real.length === 0, real.join(' | '))
  await context.close()

  const other = await openPage('/')
  await other.page.getByRole('searchbox', { name: 'Which temple are you visiting?' }).fill('banke')
  await other.page.locator('.finder-results').getByRole('button', { name: /Banke Bihari/ }).first().click()
  const sheet2 = other.page.getByRole('dialog')
  await sheet2.getByRole('tab', { name: 'Book' }).click()
  const panel2 = sheet2.locator('section.giving')
  assert(await panel2.getByText(/could not confirm an official online donation page/).isVisible(), 'missing honest line')
  assert((await panel2.locator('a[href]').count()) === 0, 'Banke Bihari must link no donation page')
  await other.context.close()
})

await check('accessibility: no serious or critical axe violations (home, opening calendar, temple guide)', async () => {
  const { page, context } = await openPage('/')
  const home = await axe(page)
  await context.close()
  const calendar = await openPage('/#/calendar')
  await calendar.page.locator('#calendar').waitFor()
  const month = await axe(calendar.page)
  await calendar.context.close()
  const guide = await openPage('/temple/kashi/')
  const temple = await axe(guide.page)
  await guide.context.close()
  const all = [...home, ...month, ...temple]
  assert(all.length === 0, all.join(', '))
})

await browser.close()
server.close()
const failed = results.filter((r) => !r.ok)
console.log(`\n${results.length - failed.length}/${results.length} e2e checks passed`)
process.exit(failed.length ? 1 : 0)
