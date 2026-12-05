const toggle = document.querySelector<HTMLButtonElement>('[data-sidenav-toggle]')
const nav = document.getElementById('sidenav')
const scrim = document.querySelector<HTMLElement>('[data-scrim]')
const page = document.querySelector<HTMLElement>('[data-page]')
const desktop = window.matchMedia('(min-width: 66rem)')

function setOpen(open: boolean): void {
  if (!toggle || !nav || !scrim || !page) return
  toggle.setAttribute('aria-expanded', String(open))
  nav.toggleAttribute('data-open', open)
  scrim.hidden = !open
  page.inert = open
  document.body.style.overflow = open ? 'hidden' : ''
}

const isOpen = () => toggle?.getAttribute('aria-expanded') === 'true'

function close(): void {
  setOpen(false)
  toggle?.focus()
}

toggle?.addEventListener('click', () => {
  setOpen(!isOpen())
  if (isOpen()) nav?.querySelector('a')?.focus()
})
scrim?.addEventListener('click', close)
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && isOpen()) close()
})
desktop.addEventListener('change', () => setOpen(false))

export {}
