import data from '../data/citation-style.json'
import { CHAPTERS, type Chapter } from './chapters'
import { assertSafeHtml } from './html'
import { citationStyleSchema, type RuleNode } from './schema'

export type { RuleNode }

/** Deepest rule level listed in the page table of contents (2.7.1 is level 3). */
export const TOC_MAX_DEPTH = 3

export const citationStyle = citationStyleSchema.parse(data)

/** `2.7.2.1` -> `2-7-2-1`. Must stay stable: old shared links rely on it. */
export function anchorId(code: string): string {
  return code.replace(/\.$/, '').replace(/\./g, '-')
}

export function displayCode(code: string): string {
  return code.replace(/\.$/, '')
}

export function depthOf(code: string): number {
  return displayCode(code).split('.').length
}

export function asArray(value: string | string[] | undefined): string[] {
  if (value === undefined) return []
  return Array.isArray(value) ? value : [value]
}

export interface TocEntry {
  id: string
  code: string
  name: string
  children: TocEntry[]
}

export function tocOf(node: RuleNode): TocEntry[] {
  return (node.rule ?? []).flatMap((child) => {
    if (!child.name || depthOf(child.code) > TOC_MAX_DEPTH) return tocOf(child)
    return [
      { id: anchorId(child.code), code: child.code, name: child.name, children: tocOf(child) },
    ]
  })
}

function htmlStrings(node: RuleNode): string[] {
  const example = node.example
  return [
    ...asArray(node.description),
    ...(typeof example === 'string' || Array.isArray(example)
      ? asArray(example)
      : Object.values(example ?? {}).flatMap(asArray)),
    ...(node.multipleTypeExample ?? []).flatMap((group) => asArray(group.example)),
  ]
}

function validateTree(roots: RuleNode[]): void {
  const codes = new Set<string>()
  const ids = new Set<string>()
  const visit = (node: RuleNode, parent?: RuleNode) => {
    if (codes.has(node.code)) throw new Error(`Duplicate rule code ${node.code}`)
    const id = anchorId(node.code)
    if (ids.has(id)) throw new Error(`Duplicate anchor id ${id}`)
    codes.add(node.code)
    ids.add(id)
    if (parent && !node.code.startsWith(`${displayCode(parent.code)}.`)) {
      throw new Error(`Rule ${node.code} is not prefixed by its parent ${parent.code}`)
    }
    htmlStrings(node).forEach((html) => assertSafeHtml(html, node.code))
    node.rule?.forEach((child) => visit(child, node))
  }
  roots.forEach((root) => visit(root))
}

validateTree(citationStyle.rule)

export interface ChapterData {
  meta: Chapter
  node: RuleNode
  title: string
}

export const chapters: ChapterData[] = CHAPTERS.map((meta) => {
  const node = citationStyle.rule.find((rule) => displayCode(rule.code) === meta.code)
  if (!node?.name) throw new Error(`Chapter ${meta.code} is missing from the data or has no name`)
  return { meta, node, title: `${meta.code} ${node.name}` }
})

if (chapters.length !== citationStyle.rule.length) {
  throw new Error('citation-style.json has chapters that are not listed in chapters.ts')
}
