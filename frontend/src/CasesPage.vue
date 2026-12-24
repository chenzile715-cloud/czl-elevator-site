<script setup>
import { sitePath } from './site-runtime'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { messages, groupsFor, regionLabel } from './cases-i18n'
import { useSiteLanguage } from './use-site-language'
import LanguageSwitcher from './LanguageSwitcher.vue'
import traditionalContent from './locales/cases-zh-Hant.json' with { type: 'json' }
import { manufacturers, manufacturerDetails, manufacturerWordmarks } from './case-manufacturers'
import PerformanceTable from './PerformanceTable.vue'
import EquipmentSpecifications from './EquipmentSpecifications.vue'

const asset = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`
const { locale, text: t, changeLanguage, notice } = useSiteLanguage(messages, 'projectsTitle')
const catalog = ref(null)
const error = ref(false)
const activeManufacturer = ref('all')
const scene = ref('all')
const region = ref('all')
const query = ref('')
const initialShown = () => Object.fromEntries(manufacturers.map(key => [key, 9]))
const shown = ref(initialShown())
const selected = ref(null)
const activePhoto = ref(0)
const dialog = ref(null)
let previousFocus

const items = computed(() => (catalog.value?.cases || []).filter(item => manufacturers.includes(item.manufacturer)))
const performanceItems = computed(() => (catalog.value?.performanceRecords || []).filter(item => manufacturers.includes(item.manufacturer)))
const allItems = computed(() => [...items.value, ...performanceItems.value])
const manufacturerItems = computed(() => items.value.filter(item => activeManufacturer.value === 'all' || item.manufacturer === activeManufacturer.value))
const manufacturerAllItems = computed(() => allItems.value.filter(item => activeManufacturer.value === 'all' || item.manufacturer === activeManufacturer.value))
const scenes = computed(() => [...new Set(manufacturerAllItems.value.flatMap(groupsFor))])
const availableRegions = computed(() => [...new Set(manufacturerAllItems.value.map(item => item.region).filter(Boolean))])
const matchesFilters = i =>
  (scene.value === 'all' || groupsFor(i).includes(scene.value)) &&
  (region.value === 'all' || i.region === region.value) &&
  (!query.value.trim() || [i.title, i.titleEn, i.location, i.locationEn, i.region, i.summary, i.summaryEn, i.model, i.sourceClientOrRegion, chineseCase(i).title, chineseCase(i).location, chineseCase(i).region, chineseCase(i).summary, t.value[i.manufacturer]].join(' ').toLowerCase().includes(query.value.trim().toLowerCase()))
const filtered = computed(() => manufacturerItems.value.filter(matchesFilters))
const filteredPerformance = computed(() => performanceItems.value.filter(item => (activeManufacturer.value === 'all' || item.manufacturer === activeManufacturer.value) && matchesFilters(item)))
const sections = computed(() => manufacturers.map(key => ({ key, ...manufacturerDetails[key], items: filtered.value.filter(item => item.manufacturer === key), performance: filteredPerformance.value.filter(item => item.manufacturer === key) })))
const hero = computed(() => items.value.find(i => i.title.includes('市长大厦')) || items.value.find(i => i.image))
const isFiltered = computed(() => activeManufacturer.value !== 'all' || scene.value !== 'all' || region.value !== 'all' || query.value)
const chineseCase = (item) => traditionalContent.cases[item.id] || item
const projectTitle = (item) => locale.value === 'zh' ? chineseCase(item).title : item.titleEn || chineseCase(item).title
const summary = (item) => locale.value === 'zh' ? chineseCase(item).summary : item.summaryEn || ''
const groupLabel = (item) => groupsFor(item).map(k => t.value[k]).join(' / ')
const countManufacturer = (key) => items.value.filter(item => item.manufacturer === key).length

watch([activeManufacturer, scene, region, query], () => { shown.value = initialShown() })
watch(activeManufacturer, () => { scene.value = 'all'; region.value = 'all' })

function reset() { activeManufacturer.value = 'all'; scene.value = 'all'; region.value = 'all'; query.value = '' }
async function load() {
  error.value = false
  try {
    const response = await fetch(asset('cases/catalog.json'))
    if (!response.ok) throw new Error('catalog')
    catalog.value = await response.json()
    const id = new URLSearchParams(window.location.search).get('project')
    if (id) {
      const item = allItems.value.find(i => i.id === id)
      if (item) openProject(item, false)
    }
  } catch { error.value = true }
}

async function openProject(item, updateUrl = true) {
  previousFocus = document.activeElement
  selected.value = item
  activePhoto.value = 0
  if (updateUrl) {
    const url = new URL(window.location.href)
    url.searchParams.set('project', item.id)
    history.pushState({}, '', url)
  }
  await nextTick()
  dialog.value?.showModal()
  document.body.style.overflow = 'hidden'
}
function closeProject(updateUrl = true) {
  dialog.value?.close()
  selected.value = null
  document.body.style.overflow = ''
  if (updateUrl) {
    const url = new URL(window.location.href)
    url.searchParams.delete('project')
    history.replaceState({}, '', url)
  }
  previousFocus?.focus()
}
function onHistory() {
  const id = new URLSearchParams(window.location.search).get('project')
  const item = allItems.value.find(i => i.id === id)
  if (item) openProject(item, false)
  else closeProject(false)
}

onMounted(() => {
  load()
  window.addEventListener('popstate', onHistory)
})
onBeforeUnmount(() => {
  window.removeEventListener('popstate', onHistory)
  document.body.style.overflow = ''
})
</script>

<template>
  <div class="cases-site">
    <header class="site-header">
      <a :href="sitePath('/cases/')" class="site-brand" :aria-label="t.site">
        <span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i></span>
        <span>{{ t.site }}<small>{{ manufacturerWordmarks }}</small></span>
      </a>
      <nav class="site-nav" :aria-label="t.projects">
        <a :href="sitePath('/')">{{ t.home }}</a>
        <a href="#projects" class="current">{{ t.projects }}</a>
        <a :href="sitePath('/services/')">{{ t.services }}</a>
        <a :href="sitePath('/contact/')">{{ t.consultation }}</a>
      </nav>
      <LanguageSwitcher :model-value="locale" :label="t.language" @update:model-value="changeLanguage" />
    </header>

    <main>
      <section class="cases-hero">
        <div class="hero-background" :style="hero?.image ? { backgroundImage: `url('${asset(hero.image)}')` } : {}"></div>
        <div class="hero-grid" aria-hidden="true"></div>
        <div class="hero-content page-width">
          <p class="eyebrow"><span></span>{{ t.eyebrow }}</p>
          <h1>{{ t.hero1 }}<br>{{ t.hero2 }}</h1>
          <p class="hero-description">{{ t.intro }}</p>
          <a class="hero-cta" href="#projects">{{ t.explore }}<span aria-hidden="true">↗</span></a>
        </div>
        <div class="hero-bottom page-width">
          <div class="hero-stats">
            <div><strong>{{ items.length || '—' }}<span>+</span></strong><small>{{ t.total }}</small></div>
            <div><strong>{{ String(manufacturers.length).padStart(2, '0') }}</strong><small>{{ t.makers }}</small></div>
            <div><strong>{{ String(scenes.length).padStart(2, '0') }}</strong><small>{{ t.sectors }}</small></div>
          </div>
          <span class="hero-caption">{{ manufacturerWordmarks }}<br>PROJECT COLLECTION <span aria-hidden="true">↓</span></span>
        </div>
      </section>

      <section id="projects" class="project-directory page-width">
        <div class="directory-heading"><div><p class="section-kicker">PROJECT COLLECTION</p><h2>{{ t.directory }}</h2></div><p>{{ t.directoryIntro }}</p></div>
        <div class="manufacturer-tabs" role="group" :aria-label="t.manufacturer">
          <button :class="{ selected: activeManufacturer === 'all' }" :aria-pressed="activeManufacturer === 'all'" @click="activeManufacturer = 'all'">{{ t.allMakers }}<span>{{ items.length }}</span></button>
          <button v-for="key in manufacturers" :key="key" :class="{ selected: activeManufacturer === key }" :aria-pressed="activeManufacturer === key" @click="activeManufacturer = key">{{ t[key] }}<span>{{ countManufacturer(key) }}</span></button>
        </div>
        <div class="filters">
          <div class="scene-filter"><span class="filter-label">{{ t.scene }}</span><div class="filter-options"><button :class="{ selected: scene === 'all' }" :aria-pressed="scene === 'all'" @click="scene = 'all'">{{ t.all }}</button><button v-for="key in scenes" :key="key" :class="{ selected: scene === key }" :aria-pressed="scene === key" @click="scene = key">{{ t[key] }}</button></div></div>
          <div class="search-row">
            <label class="region-filter"><span>{{ t.region }}</span><select v-model="region"><option value="all">{{ t.allRegions }}</option><option v-for="value in availableRegions" :key="value" :value="value">{{ regionLabel(value, locale) }}</option></select></label>
            <label class="search-input"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg><input v-model="query" type="search" :placeholder="t.search" :aria-label="t.search"></label>
            <button v-if="isFiltered" class="clear-filters" @click="reset">{{ t.clear }} ×</button>
          </div>
        </div>
        <div v-if="error" class="empty-state" role="alert"><p>{{ t.loadError }}</p><button class="outline-button" @click="load">{{ t.retry }}</button></div>
        <p v-else-if="!catalog" class="empty-state" role="status">{{ t.loading }}</p>
        <template v-else>
          <div v-if="!filtered.length && !filteredPerformance.length" class="empty-state"><h3>{{ t.empty }}</h3><p>{{ t.emptyHint }}</p><button class="outline-button" @click="reset">{{ t.clear }}</button></div>
          <section v-for="section in sections.filter(s => s.items.length || s.performance.length)" :key="section.key" class="manufacturer-section" :class="section.key">
            <header class="manufacturer-heading">
              <div class="manufacturer-name"><span class="maker-number">{{ String(manufacturers.indexOf(section.key) + 1).padStart(2, '0') }}</span><div><p class="manufacturer-wordmark">{{ section.wordmark }}<span>{{ section.shortName }}</span></p><h3>{{ t[section.key] }}</h3><p>{{ t[section.intro] }}</p></div></div>
              <p class="project-count" aria-live="polite"><span><strong>{{ section.items.length }}</strong> {{ t.projectsUnit }}</span><small v-if="section.performance.length">{{ section.performance.length }} {{ t.performanceEntries }}</small></p>
            </header>
            <section class="manufacturer-profile" :aria-labelledby="`profile-${section.key}`">
              <div class="manufacturer-profile-heading"><span>{{ t.companyProfile }}</span><h4 :id="`profile-${section.key}`">{{ t[section.company] }}</h4></div>
              <div class="manufacturer-profile-copy"><p v-for="paragraph in t[section.profile]" :key="paragraph">{{ paragraph }}</p></div>
            </section>
            <div class="project-grid">
              <article v-for="item in section.items.slice(0, shown[section.key])" :key="item.id" class="project-card">
                <button class="project-button" @click="openProject(item)">
                  <div class="project-image"><img v-if="item.image" :src="asset(item.image)" :alt="projectTitle(item)" loading="lazy" decoding="async"><div v-else class="no-image"><span aria-hidden="true">↟</span>{{ t.imageMissing }}</div><span class="maker-badge">{{ t[item.manufacturer] }}</span><span class="project-arrow" aria-hidden="true">↗</span></div>
                  <div class="project-copy"><p class="project-meta">{{ groupLabel(item) }}<span v-if="item.region">{{ regionLabel(item.region, locale) }}</span></p><h4>{{ projectTitle(item) }}</h4><p v-if="summary(item)" class="project-summary">{{ summary(item) }}</p><span class="project-link">{{ t.view }}<span aria-hidden="true">→</span></span></div>
                </button>
              </article>
            </div>
            <div v-if="shown[section.key] < section.items.length" class="load-more"><button class="outline-button" @click="shown[section.key] += 9">{{ t.more }}<span aria-hidden="true">＋</span></button><small>{{ section.items.length - shown[section.key] }} {{ t.remaining }}</small></div>
            <PerformanceTable v-if="section.performance.length" :records="section.performance" :locale="locale" :text="t" @open="openProject" />
          </section>
        </template>
      </section>
    </main>

    <footer class="cases-footer"><div class="page-width"><div><span class="footer-brand">{{ manufacturerWordmarks }}</span><p>{{ t.footer }}</p><p>{{ t.ifeFooter }}</p><p>{{ t.lwFooter }}</p></div><div class="footer-sources"><a :href="sitePath('/contact/')">{{ t.consultation }} ↗</a><span>{{ t.sources }}</span><a href="https://www.guangri.com.cn/case/index_100000001234429.html" target="_blank" rel="noopener noreferrer">{{ t.guangri }} ↗</a><a href="https://www.ifelift.com/yingyonglingyu.html" target="_blank" rel="noopener noreferrer">{{ t.ife }} ↗</a></div></div></footer>
    <div v-if="notice" class="locale-notice" role="status">{{ t.localeNotice }}<button :aria-label="t.close" @click="notice = false">×</button></div>

    <dialog ref="dialog" class="project-dialog" @cancel.prevent="closeProject()" @click="event => { if (event.target === dialog) closeProject() }">
      <div v-if="selected" class="dialog-body">
        <div class="dialog-top"><span>{{ t[selected.manufacturer] }} / {{ groupLabel(selected) }}</span><button :aria-label="t.close" @click="closeProject()">×</button></div>
        <div v-if="selected.images.length" class="detail-gallery"><img :src="asset(selected.images[activePhoto].src)" :alt="projectTitle(selected)"><div v-if="selected.images.length > 1" class="gallery-nav"><button :disabled="activePhoto === 0" :aria-label="locale === 'zh' ? '上一張圖片' : 'Previous image'" @click="activePhoto--">←</button><span>{{ activePhoto + 1 }} / {{ selected.images.length }}</span><button :disabled="activePhoto === selected.images.length - 1" :aria-label="locale === 'zh' ? '下一張圖片' : 'Next image'" @click="activePhoto++">→</button></div></div>
          <div class="detail-copy"><p class="section-kicker">PROJECT DETAILS</p><h2>{{ projectTitle(selected) }}</h2><p v-if="locale !== 'zh'" class="original-name" lang="zh-Hant" dir="ltr">{{ chineseCase(selected).title }}</p><dl class="detail-meta"><div><dt>{{ t.manufacturer }}</dt><dd>{{ t[selected.manufacturer] }}</dd></div><div><dt>{{ t.classification }}</dt><dd>{{ groupLabel(selected) }}</dd></div><div v-if="selected.location"><dt>{{ t.location }}</dt><dd>{{ locale !== 'zh' ? selected.locationEn || regionLabel(selected.region, locale) || chineseCase(selected).location : chineseCase(selected).location }}</dd></div></dl>
          <h3>{{ t.overview }}</h3>
          <template v-if="locale === 'zh'"><p v-for="(paragraph, index) in chineseCase(selected).paragraphs.length ? chineseCase(selected).paragraphs : [chineseCase(selected).summary || t.noDescription]" :key="index" class="detail-paragraph">{{ paragraph }}</p></template>
          <template v-else><p v-for="(paragraph, index) in selected.paragraphsEn?.length ? selected.paragraphsEn : [selected.summaryEn || t.noDescription]" :key="index" class="detail-paragraph">{{ paragraph }}</p><details v-if="selected.paragraphs.length" class="original-description"><summary>{{ t.originalText }}</summary><p v-for="(paragraph, index) in chineseCase(selected).paragraphs" :key="index" lang="zh-Hant">{{ paragraph }}</p></details></template>
          <EquipmentSpecifications v-if="selected.specifications?.length" :records="selected.specifications" :text="t" />
        </div>
      </div>
    </dialog>
  </div>
</template>
