/* Tap-to-play temple chant on static guide pages. No autoplay; files load on tap. */
;(function () {
  const root = document.querySelector('[data-temple-chant]')
  if (!root) return
  const button = root.querySelector('[data-chant-toggle]')
  const audio = root.querySelector('audio')
  if (!(button instanceof HTMLButtonElement) || !(audio instanceof HTMLAudioElement)) return

  const playLabel = button.getAttribute('data-play') || 'Play chant'
  const pauseLabel = button.getAttribute('data-pause') || 'Pause chant'

  const setPlaying = (playing) => {
    button.setAttribute('aria-pressed', playing ? 'true' : 'false')
    button.textContent = playing ? pauseLabel : playLabel
  }

  const stop = () => {
    audio.pause()
    try {
      audio.currentTime = 0
    } catch {
      /* Some browsers throw if the media is not loaded yet. */
    }
    setPlaying(false)
  }

  button.hidden = false
  button.addEventListener('click', () => {
    if (!audio.paused) {
      audio.pause()
      setPlaying(false)
      return
    }
    const attempt = audio.play()
    if (attempt && typeof attempt.then === 'function') {
      attempt.then(() => setPlaying(true)).catch(() => setPlaying(false))
    } else {
      setPlaying(!audio.paused)
    }
  })

  audio.addEventListener('play', () => setPlaying(true))
  audio.addEventListener('pause', () => {
    if (audio.ended) return
    setPlaying(false)
  })
  window.addEventListener('pagehide', stop)
})()
