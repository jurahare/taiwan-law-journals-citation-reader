// Cycles light -> dark -> auto. Keeps the `theme` key used by the previous site.
const ORDER = ['light', 'dark', 'auto'] as const
type Theme = (typeof ORDER)[number]
const LABELS: Record<Theme, string> = { light: '淺色', dark: '深色', auto: '跟隨系統' }

const button = document.querySelector<HTMLButtonElement>('[data-theme-toggle]')
const label = button?.querySelector('[data-theme-label]')
const system = window.matchMedia('(prefers-color-scheme: dark)')

function read(): Theme {
  try {
    const stored = localStorage.getItem('theme')
    if (stored === 'light' || stored === 'dark') return stored
  } catch {
    // storage can be unavailable
  }
  return 'auto'
}

let theme = read()

function apply(): void {
  const resolved = theme === 'auto' ? (system.matches ? 'dark' : 'light') : theme
  document.documentElement.setAttribute('data-theme', resolved)
  if (label) label.textContent = LABELS[theme]
  button?.setAttribute('aria-label', `切換主題（目前：${LABELS[theme]}）`)
}

button?.addEventListener('click', () => {
  theme = ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length] ?? 'auto'
  try {
    localStorage.setItem('theme', theme)
  } catch {
    // keep the choice for this page only
  }
  apply()
})
system.addEventListener('change', apply)
if (button) button.hidden = false
apply()

export {}
