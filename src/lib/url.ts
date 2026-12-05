const base = import.meta.env.BASE_URL.replace(/\/?$/, '/')

/** Prefix a site-relative path with the configured base. `withBase('2-zh/')`. */
export function withBase(path = ''): string {
  return base + path.replace(/^\//, '')
}
