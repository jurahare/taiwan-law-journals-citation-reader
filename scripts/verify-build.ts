// Post-build checks on dist/. Run with `node scripts/verify-build.ts`.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { CHAPTERS } from '../src/lib/chapters.ts'

const BASE = '/taiwan-law-journals-citation-reader/'
const ORIGIN = 'https://dev.jurahare.org'
const DIST = process.argv[2] ?? 'dist'

interface Rule {
  code: string
  rule?: Rule[]
}

const errors: string[] = []
const data = JSON.parse(readFileSync('src/data/citation-style.json', 'utf8')) as { rule: Rule[] }

const htmlFiles = readdirSync(DIST, { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.html'))
  .map((file) => file.split(sep).join('/'))

const pages = new Map(
  htmlFiles.map((file) => {
    // Script bodies are not markup.
    const html = readFileSync(join(DIST, file), 'utf8').replace(
      /(<script\b[^>]*>)[\s\S]*?<\/script>/g,
      '$1</script>',
    )
    const ids = [...html.matchAll(/\sid="([^"]*)"/g)].map((match) => match[1]!)
    return [file, { html, ids }]
  }),
)

// 1. Every rule code has exactly one anchor, on its chapter page.
const walk = (rule: Rule): string[] => [rule.code, ...(rule.rule ?? []).flatMap(walk)]
for (const chapter of data.rule) {
  const number = chapter.code.replace(/\.$/, '')
  const slug = CHAPTERS.find((item) => item.code === number)?.slug
  const page = pages.get(`${slug}/index.html`)
  if (!page) {
    errors.push(`missing page for chapter ${number}`)
    continue
  }
  for (const code of walk(chapter)) {
    const id = code.replace(/\.$/, '').replace(/\./g, '-')
    const count = page.ids.filter((item) => item === id).length
    if (count !== 1) errors.push(`${slug}: anchor #${id} appears ${count} times`)
  }
}

for (const [file, { html }] of pages) {
  const url = new URL(BASE + file.replace(/(^|\/)index\.html$/, '$1'), ORIGIN)

  // 2 and 4. Internal links resolve, and root-relative links carry the base.
  for (const [, , raw = ''] of html.matchAll(/\s(href|src)="([^"]*)"/g)) {
    const value = raw.replaceAll('&amp;', '&').replaceAll('&#38;', '&')
    if (value.startsWith('/') && !value.startsWith('//') && !value.startsWith(BASE)) {
      errors.push(`${file}: link without base: ${value}`)
      continue
    }
    const target = new URL(value, url)
    // Other projects on the same origin are external to this build.
    if (target.origin !== ORIGIN || !target.pathname.startsWith(BASE)) continue
    let path = decodeURIComponent(target.pathname.slice(BASE.length))
    if (path === '' || path.endsWith('/')) path += 'index.html'
    if (!existsSync(join(DIST, path))) {
      errors.push(`${file}: broken link ${value}`)
      continue
    }
    const hash = decodeURIComponent(target.hash.slice(1))
    if (
      hash &&
      !pages.get(relative(DIST, join(DIST, path)).split(sep).join('/'))?.ids.includes(hash)
    ) {
      errors.push(`${file}: missing anchor ${value}`)
    }
  }

  // 3. Chapter pages: one h1 and no skipped heading levels.
  if (CHAPTERS.some((chapter) => file === `${chapter.slug}/index.html`)) {
    const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map((match) => Number(match[1]))
    if (levels.filter((level) => level === 1).length !== 1) errors.push(`${file}: expected one h1`)
    levels.reduce((previous, level) => {
      if (level > previous + 1) errors.push(`${file}: heading jumps from h${previous} to h${level}`)
      return level
    }, 0)
  }
}

if (errors.length > 0) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log(`verify-build: ${pages.size} pages OK`)
