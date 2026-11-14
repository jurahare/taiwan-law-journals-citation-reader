<template>
  <div>
    <!-- 麵包屑：對應 useSchemaOrg 的 defineBreadcrumb -->
    <nav aria-label="麵包屑導覽列">
      <ul>
        <li><NuxtLink to="https://dev.jurahare.org/">JuraHare</NuxtLink></li>
        <li>
          <NuxtLink to="/">法學期刊引註格式凡例</NuxtLink>
        </li>
        <li><span aria-current="page">格式總覽</span></li>
      </ul>
    </nav>

    <h1>引註格式總覽</h1>

    <!-- Language filter -->
    <fieldset class="language-filter">
      <legend>顯示語言</legend>
      <label v-for="lang in languageOptions" :key="lang.code">
        <input
          type="checkbox"
          :checked="filter.isVisible(lang.code)"
          @change="filter.toggle(lang.code)"
        />
        {{ lang.name }}
      </label>
    </fieldset>

    <!-- 校對狀態警告 -->
    <aside class="proofread-warning" role="note">
      <strong>⚠ 校對狀態提醒：</strong>本專案僅校對中文、法文的引註格式，英文、日文、德文係由程式初步自 PDF
      檔分析，未經人工確認，請謹慎使用。
    </aside>

    <!-- TOC + Content layout -->
    <div class="citations-layout">
      <!-- Desktop TOC: visible sidebar -->
      <div class="toc-desktop">
        <CitationToc
          :rules="categories"
          :language-filter="filter"
          :active-codes="activeCategoryCodes"
        />
      </div>

      <!-- Mobile TOC: details/summary wrapper -->
      <details class="toc-mobile">
        <summary>目錄</summary>
        <CitationToc
          :rules="categories"
          :language-filter="filter"
          :active-codes="activeCategoryCodes"
        />
      </details>

      <!-- Main content -->
      <div>
        <section
          v-for="cat in categories"
          v-show="filter.isVisible(cat.code)"
          :key="cat.code"
          :id="anchorId(cat.code)"
          :data-code="cat.code"
          class="citation-category"
        >
          <h2>{{ cat.code }} {{ cat.name || '' }}</h2>

          <template v-if="cat.description">
            <p v-if="typeof cat.description === 'string'">{{ cat.description }}</p>
            <p v-else v-for="(line, i) in cat.description" :key="i">{{ line }}</p>
          </template>

          <!-- Level-2 rules -->
          <template v-if="cat.rule">
            <template v-for="child in cat.rule" :key="child.code">
              <!-- Pure description: only code + description, no name -->
              <template v-if="isPureDescription(child)">
                <p
                  v-for="(line, i) in asDescriptionArray(child.description)"
                  :key="i"
                  :id="i === 0 ? anchorId(child.code) : undefined"
                >
                  {{ child.code }}
                  <!-- eslint-disable-next-line vue/no-v-html -->
                  <span v-html="line" />
                </p>
              </template>

              <!-- Everything else: card -->
              <CitationCard v-else :rule="child" />
            </template>
          </template>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">

import type { CitationRule } from '~/types/citation'

const { data: citationData } = await useAsyncData('citation-style', () =>
  queryCollection('citation_style').first(),
)

const src = computed(() => citationData.value?.sourceDataIntroduction)

useSchemaOrg([
  defineWebPage({
    name: '引註格式總覽 - 法學期刊引註格式凡例',
    dateModified: src.value?.lastUpdated,
    isBasedOn: {
      '@type': 'CreativeWork',
      name: src.value?.name,
      url: src.value?.sourceURI,
    },
  }),
  defineBreadcrumb({
    itemListElement: [
      { name: 'JuraHare', item: 'https://dev.jurahare.org/' },
      { name: '法學期刊引註格式凡例', item: 'https://dev.jurahare.org/taiwan-law-journals-citation-reader/' },
      { name: '格式總覽', item: 'https://dev.jurahare.org/taiwan-law-journals-citation-reader/citations' },
    ],
  }),
])

useSeoMeta({
  title: '引註格式總覽 - 法學期刊引註格式凡例',
  ogTitle: '引註格式總覽 - 法學期刊引註格式凡例',
  description: '這個網頁把〈法學期刊引註格式凡例〉處理成方便瀏覽的型式，可以依據文獻語言不同來分組。',
  ogDescription: '這個網頁把〈法學期刊引註格式凡例〉處理成方便瀏覽的型式，可以依據文獻語言不同來分組。',
})

const categories = computed(() => (citationData.value?.rule ?? []) as CitationRule[])

const filter = useLanguageFilter()

const languageOptions = [
  { code: '2.', name: '中文 zh' },
  { code: '3.', name: '英文 en' },
  { code: '4.', name: '德文 de' },
  { code: '5.', name: '日文 ja' },
  { code: '6.', name: '法文 fr' },
]

function isPureDescription(rule: CitationRule): boolean {
  return !rule.name && !!rule.description
}

function asDescriptionArray(desc: string | string[] | undefined): string[] {
  if (!desc) return []
  return Array.isArray(desc) ? desc : [desc]
}

function anchorId(code: string): string {
  return code.replace(/\.$/, '').replace(/\./g, '-')
}

// Lazy TOC: track which category sections are currently in view
// null = observer not yet fired (initial state, show nothing)
const activeCategoryCodes = ref<string[] | null>(null)
let observer: IntersectionObserver | null = null

onMounted(() => {
  observer = new IntersectionObserver(
    (entries) => {
      const codes = new Set(activeCategoryCodes.value ?? [])
      for (const entry of entries) {
        const code = (entry.target as HTMLElement).dataset.code
        if (!code) continue
        if (entry.isIntersecting) {
          codes.add(code)
        } else {
          codes.delete(code)
        }
      }
      activeCategoryCodes.value = Array.from(codes)
    },
    { rootMargin: '0px 0px -60% 0px' },
  )

  document.querySelectorAll('.citation-category').forEach((el) => observer!.observe(el))
})

onUnmounted(() => {
  observer?.disconnect()
})
</script>
