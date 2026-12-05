// Inlined in <head> so the theme is set before first paint. The `js` class gates
// styles that would hide content when scripts are disabled.
export const themeInit = `(function () {
  var root = document.documentElement
  root.classList.add('js')
  var stored = null
  try {
    stored = localStorage.getItem('theme')
  } catch (e) {}
  var dark =
    stored === 'dark' ||
    (stored !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  root.setAttribute('data-theme', dark ? 'dark' : 'light')
})()`
