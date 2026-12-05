const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-toc] a')]
const targets = links
  .map((link) => document.getElementById(link.hash.slice(1)))
  .filter((element) => element !== null)

function mark(id: string): void {
  for (const link of links) {
    if (link.hash === `#${id}`) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  }
}

// The current section is the last listed heading above the top third of the viewport.
function update(): void {
  const limit = window.innerHeight * 0.3
  const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
  // A linked heading wins while it is still on screen near the top, or at the page end.
  const linked = targets.find((target) => target.id === location.hash.slice(1))
  if (linked) {
    const { top } = linked.getBoundingClientRect()
    if (top >= 0 && top <= (atEnd ? window.innerHeight : limit)) return mark(linked.id)
  }
  let current = targets[0]
  for (const target of targets) {
    if (target.getBoundingClientRect().top <= limit) current = target
    else break
  }
  if (atEnd) current = targets[targets.length - 1]
  if (current) mark(current.id)
}

let queued = false
function schedule(): void {
  if (queued) return
  queued = true
  requestAnimationFrame(() => {
    queued = false
    update()
  })
}

if (targets.length > 0) {
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  window.addEventListener('hashchange', schedule)
  update()
}

export {}
