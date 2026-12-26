// Festival page helper (optional): hides days that have passed (IST) and adds the temple filter.
// The page works without it; every festival is plain HTML.
;(() => {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
  for (const el of document.querySelectorAll('[data-end]')) if (el.dataset.end < today) el.remove()
  const groups = [...document.querySelectorAll('.fest-month')]
  const count = document.querySelector('.undated-count')
  const tidy = () => {
    for (const group of groups) group.hidden = ![...group.querySelectorAll('li')].some((li) => !li.hidden)
    if (count) count.textContent = String(document.querySelectorAll('.fest-undated li:not([hidden])').length)
  }
  const wrap = document.querySelector('.fest-filter')
  const select = document.getElementById('fest-filter')
  if (!wrap || !select) return tidy()
  const apply = () => {
    const value = select.value
    for (const el of document.querySelectorAll('[data-temples]')) {
      el.hidden = value !== 'all' && !el.dataset.temples.split(' ').includes(value)
    }
    tidy()
  }
  const wanted = new URLSearchParams(location.search).get('temple')
  if (wanted && [...select.options].some((option) => option.value === wanted)) select.value = wanted
  select.addEventListener('change', apply)
  wrap.hidden = false
  apply()
})()
