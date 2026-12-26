// Static temple guides are built once per deploy. A fixed-date release carries both its
// "before" and "after" status text; show the one that is true on the reader's clock.
for (const el of document.querySelectorAll('[data-opens]')) {
  const opens = Date.parse(el.getAttribute('data-opens') || '')
  if (Number.isNaN(opens)) continue
  const passed = opens <= Date.now()
  el.querySelector('[data-when="before"]')?.toggleAttribute('hidden', passed)
  el.querySelector('[data-when="after"]')?.toggleAttribute('hidden', !passed)
}
