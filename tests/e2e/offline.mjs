// Airplane-mode check for "Save for offline" against the production build (npm run build first).
// CHROME_PATH=/path/to/chrome npm run test:e2e:offline
// SHOTS=/some/dir also saves phone screenshots there.
import { mkdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
import { startServer } from './serve.mjs'

const require = createRequire(import.meta.url)
const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8')
const PORT = 4322
const BASE = `http://127.0.0.1:${PORT}`
const executablePath = process.env.CHROME_PATH
if (!executablePath) {
  console.error('Set CHROME_PATH to a Chromium or Chrome binary.')
  process.exit(2)
}
const SHOTS = process.env.SHOTS
if (SHOTS) mkdirSync(SHOTS, { recursive: true })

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
    results.push({ name, ok: false })
    console.log(`✗ ${name}\n    ${String(error?.message ?? error).split('\n')[0]}`)
  }
}
function assert(condition, message) {
  if (!condition) throw new Error(message)
}
async function shot(page, name) {
  if (SHOTS) await page.waitForTimeout(700) // let the sheet finish sliding in
  if (SHOTS) await page.screenshot({ path: join(SHOTS, `${name}.png`) })
}
async function axe(page) {
  await page.waitForTimeout(700) // the sheet fades in; checking mid-fade reports false contrast failures
  await page.evaluate(axeSource)
  const violations = await page.evaluate(async () => (await window.axe.run(document)).violations)
  return violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' ; ')}`)
}

const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  timezoneId: 'Asia/Kolkata',
  serviceWorkers: 'allow',
})
const page = await context.newPage()
const errors = []
page.on('pageerror', (err) => errors.push(err.message))

async function openVisitTab() {
  await page.getByRole('tab', { name: /Visit|दर्शन|यात्रा/ }).first().click()
}

await check('online: the service worker takes control', async () => {
  await page.goto(`${BASE}/?temple=tirumala`, { waitUntil: 'load' })
  await page.evaluate(() => navigator.serviceWorker.ready)
  if (!(await page.evaluate(() => Boolean(navigator.serviceWorker.controller)))) await page.reload({ waitUntil: 'load' })
  assert(await page.evaluate(() => Boolean(navigator.serviceWorker.controller)), 'no service worker in control')
})

await check('online: a booking saved on the phone, then Save for offline on Tirumala', async () => {
  await page.evaluate(() =>
    localStorage.setItem(
      'darshanslot-bookings',
      JSON.stringify([{ id: 'test1234', templeId: 'tirumala', date: '2027-01-20', time: '09:00', kind: 'darshan', ref: 'TEST-REF', people: 2, note: '' }]),
    ),
  )
  await page.reload({ waitUntil: 'load' })
  await openVisitTab()
  const card = page.locator('.offline-pack')
  await card.waitFor()
  await shot(page, '1-visit-tab-before-save')
  await card.getByRole('button', { name: 'Save for offline' }).click()
  await card.getByText(/Saved on this phone/).waitFor({ timeout: 20000 })
  assert(await card.getByText(/Upcoming: 1/).isVisible(), 'booking count missing')
  assert(await card.getByRole('link', { name: /call 112/ }).isVisible(), '112 line missing')
  const keys = await page.evaluate(() => caches.keys())
  assert(keys.includes('darshanslot-pack-shell') && keys.includes('darshanslot-pack-t-tirumala'), `pack caches missing: ${keys}`)
  await card.scrollIntoViewIfNeeded()
  await shot(page, '2-saved')
  const v = await axe(page)
  assert(v.length === 0, v.join(' | '))
})

await check('online: saving again in Hindi adds the Hindi files', async () => {
  await page.evaluate(() => localStorage.setItem('darshan-lang', 'hi'))
  await page.goto(`${BASE}/?temple=tirumala`, { waitUntil: 'load' })
  await page.locator('.sheet').waitFor()
  await page.locator('#sheet-tab-visit').click()
  const card = page.locator('.offline-pack')
  await card.locator('button').first().click()
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('darshanslot-offline-packs') ?? '{}').packs?.tirumala?.locales?.includes('hi'), null, { timeout: 20000 })
  await card.getByText(/इस फ़ोन पर सहेजा गया/).waitFor()
  const hindiFiles = await page.evaluate(async () => (await (await caches.open('darshanslot-pack-shell')).keys()).map((r) => new URL(r.url).pathname).filter((p) => /\/assets\/(hi|names-hi|prose-hi)-/.test(p)))
  assert(hindiFiles.length === 3, `Hindi files in pack: ${hindiFiles.length}`)
  await shot(page, '2b-saved-hindi')
})

await check('online: a Jain tirth (Palitana) saves the same way', async () => {
  await page.evaluate(() => localStorage.setItem('darshan-lang', 'en'))
  await page.goto(`${BASE}/?temple=palitana`, { waitUntil: 'load' })
  await page.locator('#sheet-tab-visit').click()
  const card = page.locator('.offline-pack')
  await card.getByRole('button', { name: 'Save for offline' }).click()
  await card.getByText(/Saved on this phone/).waitFor({ timeout: 20000 })
})

await check('airplane mode: Tirumala opens from the saved copy with its saved date', async () => {
  await page.evaluate(() => localStorage.setItem('darshan-lang', 'en'))
  // Only the pack may serve the page: empty the ordinary visit cache first.
  await page.evaluate(() => caches.delete('darshanslot-v2'))
  await context.setOffline(true)
  await page.goto(`${BASE}/?temple=tirumala`, { waitUntil: 'load' })
  const banner = page.locator('.op-banner')
  await banner.waitFor({ timeout: 10000 })
  assert(/You are offline\. Showing the copy saved on/.test(await banner.innerText()), 'saved-date banner missing')
  assert(await page.locator('.op-computed').isVisible(), 'open-now offline label missing')
  assert((await page.locator('.temple-photo').count()) === 0, 'Wikimedia photo shown offline')
  await shot(page, '3-offline-overview')
  await page.locator('#sheet-tab-guide').click()
  await page.locator('#sheet-panel-guide h3, #sheet-panel-guide h4').first().waitFor({ timeout: 10000 })
  assert(!(await page.getByText(/could not load|couldn't load/i).count()), 'guide did not load offline')
  await shot(page, '4-offline-guide')
  await page.locator('#sheet-tab-visit').click()
  await page.locator('.dress-card, .offline-pack').first().waitFor()
  await shot(page, '5-offline-visit')
  const v = await axe(page)
  assert(v.length === 0, v.join(' | '))
})

await check('airplane mode: Hindi page opens with Hindi words', async () => {
  await page.evaluate(() => localStorage.setItem('darshan-lang', 'hi'))
  await page.goto(`${BASE}/?temple=tirumala`, { waitUntil: 'load' })
  await page.locator('.op-banner').getByText(/आप ऑफ़लाइन हैं/).waitFor({ timeout: 10000 })
  await shot(page, '6-offline-hindi')
  await page.evaluate(() => localStorage.setItem('darshan-lang', 'en'))
})

await check('airplane mode: My Yatra lists the saved temple and the booking', async () => {
  await page.goto(`${BASE}/#/yatra`, { waitUntil: 'load' })
  const list = page.locator('.offline-packs')
  await list.waitFor({ timeout: 10000 })
  assert(await list.getByText(/Tirumala/).first().isVisible(), 'saved temple not listed')
  assert(await page.getByText('TEST-REF').first().isVisible(), 'booking not shown offline')
  await list.scrollIntoViewIfNeeded()
  await shot(page, '7-offline-my-yatra')
})

await check('airplane mode: the Jain tirth opens from its saved copy', async () => {
  await page.goto(`${BASE}/?temple=palitana`, { waitUntil: 'load' })
  await page.locator('.op-banner').waitFor({ timeout: 10000 })
  await shot(page, '8-offline-palitana')
})

await check('airplane mode: a temple that was not saved says so', async () => {
  await page.goto(`${BASE}/?temple=kashi`, { waitUntil: 'load' })
  await page.getByText(/this temple is not saved/).waitFor({ timeout: 10000 })
})

await check('online again: Remove clears the pack from the phone', async () => {
  await context.setOffline(false)
  await page.goto(`${BASE}/#/yatra`, { waitUntil: 'load' })
  const list = page.locator('.offline-packs')
  await list.getByRole('button', { name: 'Remove all saved temples' }).click()
  await list.waitFor({ state: 'detached' })
  const keys = await page.evaluate(() => caches.keys())
  assert(!keys.some((k) => k.startsWith('darshanslot-pack-')), `pack caches left: ${keys}`)
  assert(errors.length === 0, `page errors: ${errors.join(' | ')}`)
})

await browser.close()
server.close()
const failed = results.filter((r) => !r.ok)
console.log(`\n${results.length - failed.length}/${results.length} offline checks passed`)
process.exit(failed.length ? 1 : 0)
