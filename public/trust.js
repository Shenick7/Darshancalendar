const find = document.getElementById('find')
const filter = document.getElementById('filter')
const guides = [...document.querySelectorAll('.record')]
function update() {
  let count = 0
  const query = find.value.trim().toLowerCase()
  for (const guide of guides) {
    guide.hidden = !guide.dataset.find.toLowerCase().includes(query) ||
      Boolean(filter.value && !guide.dataset.flags.split(' ').includes(filter.value))
    if (!guide.hidden) count++
  }
  document.getElementById('count').textContent = count
    ? count + ' of ' + guides.length + ' guides'
    : 'No matching guides. Try another name or choose All guides.'
}
function reveal() {
  const guide = document.getElementById(location.hash.slice(1))
  if (!guides.includes(guide)) return
  find.value = filter.value = ''
  update()
  guide.open = true
  guide.scrollIntoView()
}
document.querySelector('.filters').hidden = false
find.addEventListener('input', update)
filter.addEventListener('change', update)
window.addEventListener('hashchange', reveal)
update()
reveal()
