// Applies the saved light/dark choice before first paint. ?theme=dark|light|auto sets it.
;(function () {
  var KEY = 'darshan-theme'
  var root = document.documentElement
  try {
    var param = new URLSearchParams(location.search).get('theme')
    if (param === 'dark' || param === 'light') localStorage.setItem(KEY, param)
    if (param === 'auto') localStorage.removeItem(KEY)
    var saved = localStorage.getItem(KEY)
    if (saved === 'dark' || saved === 'light') root.setAttribute('data-theme', saved)
  } catch (e) {
    /* private mode: follow the system */
  }
})()
