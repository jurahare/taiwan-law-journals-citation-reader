// Slugs are declared here on purpose: they are public URLs and must not follow data edits.
export const CHAPTERS = [
  { code: '1', slug: '1-general', lang: 'zh-Hant-TW', proofread: true },
  { code: '2', slug: '2-zh', lang: 'zh-Hant-TW', proofread: true },
  { code: '3', slug: '3-en', lang: 'en', proofread: false },
  { code: '4', slug: '4-de', lang: 'de', proofread: false },
  { code: '5', slug: '5-ja', lang: 'ja', proofread: false },
  { code: '6', slug: '6-fr', lang: 'fr', proofread: true },
] as const

export type Chapter = (typeof CHAPTERS)[number]
