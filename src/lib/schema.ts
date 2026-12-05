import { z } from 'astro/zod'

const text = z.union([z.string(), z.array(z.string())])

export interface RuleNode {
  code: string
  name?: string
  description?: string | string[]
  format?: string | string[]
  example?: string | string[] | Record<string, string | string[]>
  multipleTypeExample?: { type: string; example: string | string[] }[]
  webNote?: string
  rule?: RuleNode[]
}

export const ruleSchema: z.ZodType<RuleNode> = z.lazy(() =>
  z.strictObject({
    code: z.string().regex(/^\d+\.$|^\d+(\.\d+)+$/),
    name: z.string().optional(),
    description: text.optional(),
    format: text.optional(),
    example: z.union([text, z.record(z.string(), text)]).optional(),
    multipleTypeExample: z.array(z.strictObject({ type: z.string(), example: text })).optional(),
    webNote: z.string().optional(),
    rule: z.array(ruleSchema).optional(),
  }),
)

export const citationStyleSchema = z.strictObject({
  sourceDataIntroduction: z.strictObject({
    supportedBy: z.string(),
    project: z.string(),
    name: z.string(),
    lastUpdated: z.string(),
    sourceURI: z.url(),
    sourceDescription: z.string(),
  }),
  schema: z.strictObject({
    categories: z.string(),
    format: z.string(),
    differences: z.array(z.string()),
  }),
  rule: z.array(ruleSchema),
})
