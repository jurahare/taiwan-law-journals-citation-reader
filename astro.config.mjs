// @ts-check
import { defineConfig } from 'astro/config'

export default defineConfig({
  site: 'https://dev.jurahare.org',
  base: '/taiwan-law-journals-citation-reader',
  trailingSlash: 'always',
  output: 'static',
  build: { format: 'directory' },
  // Astro 7 defaults to JSX whitespace rules, which would glue inline elements together.
  compressHTML: true,
})
