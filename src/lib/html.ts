// Build-time allowlist for the inline HTML stored in citation-style.json.
const SPAN_CLASSES = ['smallcaps', 'italic', 'underline', 'ja-text']
const ALLOWED_ATTRS: Record<string, string[]> = {
  span: ['class', 'lang'],
  sup: [],
  a: ['href', 'target', 'rel'],
}

export function assertSafeHtml(html: string, where: string): void {
  const fail = (reason: string) => {
    throw new Error(`Rule ${where}: ${reason} in ${JSON.stringify(html)}`)
  }
  const tagPattern = /<(\/?)([a-zA-Z][\w-]*)((?:\s+[\w-]+="[^"<>]*")*)\s*>/g
  const open: string[] = []
  const rest = html.replace(tagPattern, (_, closing: string, tag: string, attrs: string) => {
    const allowed = Object.hasOwn(ALLOWED_ATTRS, tag) ? ALLOWED_ATTRS[tag] : undefined
    if (!allowed) fail(`tag <${tag}> is not allowed`)
    if (closing && attrs) fail('closing tag with attributes')
    for (const [, name = '', value = ''] of attrs.matchAll(/([\w-]+)="([^"]*)"/g)) {
      if (!allowed!.includes(name)) fail(`attribute "${name}" is not allowed on <${tag}>`)
      if (name === 'class' && !SPAN_CLASSES.includes(value)) fail(`unknown class "${value}"`)
      if (name === 'href' && !/^https?:\/\//.test(value)) fail('href must be http(s)')
    }
    if (!closing) open.push(tag)
    else if (open.pop() !== tag) fail(`unexpected closing tag </${tag}>`)
    return ''
  })
  if (open.length > 0) fail(`unclosed tag <${open.at(-1)}>`)
  if (rest.includes('<')) fail('malformed markup')
}
