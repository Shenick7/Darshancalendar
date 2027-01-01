/**
 * Links from a temple page to Bharat Build, the same maker's site on India's metros, railways
 * and infrastructure projects. Only pages Bharat Build really has are linked: a state page for
 * the temple's state, and a transit page when the temple's own town has one.
 * Lists as on Bharat Build, read 1 Jan 2027.
 */
export const BHARAT_BUILD = 'https://bharatbuild-site.pages.dev'

/** State or UT name, spelt as DarshanSlot spells it → Bharat Build page slug. */
export const BHARAT_BUILD_STATES = {
  'Andhra Pradesh': 'andhra-pradesh',
  Bihar: 'bihar',
  'Dadra and Nagar Haveli and Daman and Diu': 'dadra-and-nagar-haveli-and-daman-and-diu',
  Delhi: 'delhi',
  Goa: 'goa',
  Gujarat: 'gujarat',
  Haryana: 'haryana',
  'Jammu and Kashmir': 'jammu-and-kashmir',
  Karnataka: 'karnataka',
  Kerala: 'kerala',
  'Madhya Pradesh': 'madhya-pradesh',
  Maharashtra: 'maharashtra',
  Punjab: 'punjab',
  Rajasthan: 'rajasthan',
  'Tamil Nadu': 'tamil-nadu',
  Telangana: 'telangana',
  'Uttar Pradesh': 'uttar-pradesh',
  Uttarakhand: 'uttarakhand',
  'West Bengal': 'west-bengal',
}

/** Towns with a Bharat Build transit page (metro, Namo Bharat or city transport). */
export const BHARAT_BUILD_TRANSIT = {
  Agra: 'agra', Ahmedabad: 'ahmedabad', Bengaluru: 'bengaluru', Bhopal: 'bhopal', Chennai: 'chennai',
  Delhi: 'delhi', Gurugram: 'gurugram', Hyderabad: 'hyderabad', Indore: 'indore', Jaipur: 'jaipur',
  Kanpur: 'kanpur', Kochi: 'kochi', Kolkata: 'kolkata', Lucknow: 'lucknow', Meerut: 'meerut',
  Mumbai: 'mumbai', Nagpur: 'nagpur', 'Navi Mumbai': 'navi-mumbai', Noida: 'noida', Patna: 'patna', Pune: 'pune',
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** The Bharat Build pages for one temple, or an empty list when Bharat Build has none. */
export function bharatBuildLinks(temple) {
  const links = []
  const town = BHARAT_BUILD_TRANSIT[temple.city]
  if (town) links.push({ href: `${BHARAT_BUILD}/transit/${town}`, label: `Metro and local transport in ${temple.city}` })
  const state = BHARAT_BUILD_STATES[temple.state]
  if (state) links.push({ href: `${BHARAT_BUILD}/states/${state}`, label: `Rail, roads and new projects in ${temple.state}` })
  return links
}

/** One short block for the temple page; empty when Bharat Build has no page for this place. */
export function renderBharatBuildLinks(temple) {
  const links = bharatBuildLinks(temple)
  if (!links.length) return ''
  const items = links
    .map((l) => `<li><a href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a></li>`)
    .join('')
  return `<aside class="bharat-build" lang="en" aria-label="Transport and projects nearby, on Bharat Build"><h2>Transport and projects nearby</h2><ul>${items}</ul><p>On Bharat Build, from the same maker: today’s transport and the projects coming up.</p></aside>`
}
