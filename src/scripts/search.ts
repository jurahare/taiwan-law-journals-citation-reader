// Cross-chapter search on the Pagefind index, which only exists after `pnpm build`.
interface SubResult {
  title: string
  url: string
  excerpt: string
}

interface Result {
  data(): Promise<{ meta: { title?: string }; sub_results: SubResult[] }>
}

interface Pagefind {
  options(options: { baseUrl: string }): Promise<void>
  debouncedSearch(term: string): Promise<{ results: Result[] } | null>
}

const dialog = document.querySelector<HTMLDialogElement>('#search')
const open = document.querySelector<HTMLButtonElement>('[data-search-open]')
const input = dialog?.querySelector<HTMLInputElement>('[data-search-input]')
const status = dialog?.querySelector<HTMLElement>('[data-search-status]')
const list = dialog?.querySelector<HTMLElement>('[data-search-results]')
const base = dialog?.dataset.base ?? '/'

let loading: Promise<Pagefind> | undefined

function load(): Promise<Pagefind> {
  loading ??= (async () => {
    const url = `${base}pagefind/pagefind.js`
    const pagefind = (await import(/* @vite-ignore */ url)) as Pagefind
    await pagefind.options({ baseUrl: base })
    return pagefind
  })()
  return loading
}

function item(result: SubResult, chapter: string): HTMLLIElement {
  const li = document.createElement('li')
  const link = document.createElement('a')
  link.className = 'jh-search__result'
  link.href = result.url
  const title = document.createElement('strong')
  title.textContent = result.title === chapter ? chapter : `${chapter} › ${result.title}`
  const excerpt = document.createElement('span')
  // Pagefind HTML-encodes excerpts; the only markup is its own <mark>.
  excerpt.innerHTML = result.excerpt
  link.append(title, excerpt)
  link.addEventListener('click', () => dialog?.close())
  li.append(link)
  return li
}

async function search(): Promise<void> {
  if (!input || !status || !list) return
  const term = input.value.trim()
  if (!term) {
    list.replaceChildren()
    status.textContent = ''
    return
  }
  try {
    const response = await (await load()).debouncedSearch(term)
    // null means a newer keystroke superseded this search.
    if (!response) return
    const pages = await Promise.all(response.results.map((result) => result.data()))
    if (term !== input.value.trim()) return
    const items = pages.flatMap((page) =>
      page.sub_results.slice(0, 5).map((result) => item(result, page.meta.title ?? '')),
    )
    list.replaceChildren(...items)
    status.textContent = items.length > 0 ? `顯示 ${items.length} 筆結果` : '找不到相符的內容'
  } catch {
    loading = undefined
    status.textContent = '無法載入搜尋索引'
  }
}

function show(): void {
  if (!dialog || dialog.open) return
  dialog.showModal()
  input?.focus()
}

if (dialog && open) {
  open.hidden = false
  open.addEventListener('click', show)
  dialog.querySelector('[data-search-close]')?.addEventListener('click', () => dialog.close())
  input?.addEventListener('input', () => void search())
  document.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      show()
    }
  })
}

export {}
