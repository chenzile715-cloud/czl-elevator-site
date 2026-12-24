<script setup>
import { sitePath } from './site-runtime'
import { ref } from 'vue'
import { useSiteLanguage } from './use-site-language'
import { serviceCopy } from './services-data'
import LanguageSwitcher from './LanguageSwitcher.vue'

const { locale, text: t, changeLanguage } = useSiteLanguage(serviceCopy)
const currentStep = ref(0)
const currentService = ref('installation')
const asset = filename => `${import.meta.env.BASE_URL}services/${filename}`
const nav = [['installation', 'install'], ['maintenance', 'maintenance'], ['parts', 'parts'], ['modernization', 'upgrade']]
</script>

<template>
  <div class="services-site" id="top">
    <header class="site-header">
      <a class="site-brand" :href="sitePath('/services/')" :aria-label="t.site"><span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i></span><span>{{ t.site }}<small>ENGINEERING & CARE</small></span></a>
      <nav class="site-nav" :aria-label="t.services"><a :href="sitePath('/')">{{ t.home }}</a><a :href="sitePath('/cases/')">{{ t.cases }}</a><a class="current" :href="sitePath('/services/')">{{ t.services }}</a><a :href="sitePath('/contact/')">{{ t.consultation }}</a></nav>
      <LanguageSwitcher :model-value="locale" :label="t.language" @update:model-value="changeLanguage" />
    </header>

    <main>
      <section class="service-hero" :style="{ backgroundImage: `url('${asset('hero-clean.png')}')` }">
        <div class="page-width service-hero-copy"><p class="eyebrow"><span></span>{{ t.eyebrow }}</p><h1>{{ t.hero1 }}<br>{{ t.hero2 }}</h1><p>{{ t.intro }}</p><a href="#service-overview" class="service-primary">{{ t.explore }} <span aria-hidden="true">↗</span></a></div>
        <div class="service-hero-foot page-width"><span>ENGINEERING & CARE</span><span>SCROLL TO EXPLORE <i aria-hidden="true">↓</i></span></div>
      </section>
      <nav class="service-anchor-nav" :aria-label="t.services"><div class="page-width"><a v-for="([id, label], index) in nav" :key="id" :href="`#${id}`" :class="{ selected: currentService === id }" @click="currentService = id"><small>0{{ index + 1 }}</small>{{ t[label] }}<span aria-hidden="true">↗</span></a></div></nav>

      <section id="service-overview" class="service-overview page-width">
        <div class="service-section-heading"><div><p class="section-kicker">{{ t.approach }}</p><h2>{{ t.approachTitle }}</h2></div><p>{{ t.approachIntro }}</p></div>
        <div class="service-principles"><article v-for="item in t.promises" :key="item[0]"><span>{{ item[0] }}</span><div><h3>{{ item[1] }}</h3><p>{{ item[2] }}</p></div><span aria-hidden="true">↗</span></article></div>
      </section>

      <section id="installation" class="installation-section service-block">
        <div class="page-width"><div class="service-section-heading"><div><p class="section-kicker">{{ t.installKicker }}</p><h2>{{ t.installTitle }}</h2></div><p>{{ t.installIntro }}</p></div>
          <div class="installation-layout"><div class="installation-photo"><img :src="asset('hero-clean.png')" :alt="t.processAlt" loading="lazy"><div class="installation-note"><span>0{{ currentStep + 1 }} <small>/ 04</small></span><p>{{ t.installSteps[currentStep].note }}</p></div></div>
            <div class="installation-steps" :aria-label="t.processLabel"><article v-for="(step, index) in t.installSteps" :key="index" :class="{ expanded: currentStep === index }"><h3><button :aria-expanded="currentStep === index" :aria-controls="`step-${index}`" @click="currentStep = index"><span>0{{ index + 1 }}</span>{{ step.title }}<i aria-hidden="true">{{ currentStep === index ? '−' : '+' }}</i></button></h3><div :id="`step-${index}`" v-show="currentStep === index"><p>{{ step.text }}</p></div></article></div>
          </div>
        </div>
      </section>

      <section id="maintenance" class="maintenance-section service-block"><div class="page-width"><div class="service-section-heading"><div><p class="section-kicker">{{ t.maintainKicker }}</p><h2>{{ t.maintainTitle }}</h2></div><p>{{ t.maintainIntro }}</p></div>
        <div class="maintenance-photo"><img :src="asset('maintenance.jpg')" :alt="t.maintenanceAlt" loading="lazy"><span>PREVENTIVE CARE · EVERYDAY RELIABILITY</span></div>
        <div class="maintenance-grid"><article v-for="(item, index) in t.maintainItems" :key="index"><span class="service-feature-icon" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><template v-if="index === 0"><path d="M16 3 27 8v8c0 7-11 13-11 13S5 23 5 16V8Z"/><path d="m11 16 4 4 7-8"/></template><template v-else-if="index === 1"><path d="m5 27 12-12M17 15a7 7 0 0 1-2-9l4 4 4-4-4-4a7 7 0 0 1 8 9l-6 6"/><circle cx="7" cy="25" r="2"/></template><template v-else-if="index === 2"><circle cx="16" cy="16" r="12"/><path d="M16 7v9l6 4M4 16h4m16 0h4M16 4v4m0 16v4"/></template><template v-else><path d="M7 4h18v24H7zM11 11h10m-10 5h10m-10 5h6"/><path d="M12 2h8v4h-8z"/></template></svg></span><h3>{{ item[0] }}</h3><p>{{ item[1] }}</p></article></div>
      </div></section>

      <section id="parts" class="parts-section service-block"><div class="page-width parts-layout"><div><p class="section-kicker">{{ t.partsKicker }}</p><h2>{{ t.partsTitle }}</h2><p class="parts-intro">{{ t.partsIntro }}</p><div class="parts-list"><article v-for="(item, index) in t.partsItems" :key="index"><span>0{{ index + 1 }}</span><div><h3>{{ item[0] }}</h3><p>{{ item[1] }}</p></div></article></div></div><div class="parts-photo"><img :src="asset('delivery.jpg')" :alt="t.partsAlt" loading="lazy"><span class="photo-label">PARTS & SUPPORT</span></div></div></section>

      <section id="modernization" class="modernization-section service-block"><div class="page-width"><div class="service-section-heading"><div><p class="section-kicker">{{ t.renewKicker }}</p><h2>{{ t.renewTitle }}</h2></div><p>{{ t.renewIntro }}</p></div><div class="modernization-grid"><article v-for="(item, index) in t.renewItems" :key="index"><div class="modernization-image"><img :src="asset(item[2])" :alt="item[0]" loading="lazy"><span>0{{ index + 1 }}</span></div><h3>{{ item[0] }}</h3><p>{{ item[1] }}</p></article></div></div></section>

      <section class="service-faq service-block"><div class="page-width faq-layout"><div><p class="section-kicker">{{ t.faqKicker }}</p><h2>{{ t.faqTitle }}</h2></div><div class="faq-list"><details v-for="(item, index) in t.faqs" :key="index" :open="index === 0"><summary>{{ item[0] }}<span aria-hidden="true">+</span></summary><p>{{ item[1] }}</p></details></div></div></section>

      <section class="service-closing"><div class="page-width"><div><p class="section-kicker">EXPLORE IN PRACTICE</p><h2>{{ t.closingTitle }}</h2><p>{{ t.closingText }}</p></div><a class="service-primary" :href="sitePath('/cases/')">{{ t.viewCases }}<span aria-hidden="true">↗</span></a></div></section>
    </main>
    <footer class="service-footer"><div class="page-width"><div><strong>ENGINEERING & CARE</strong><p>{{ t.footer }}</p><small>{{ t.footerNote }}</small></div><div><a :href="sitePath('/contact/')">{{ t.consultation }} ↗</a><a :href="sitePath('/cases/')">{{ t.cases }} ↗</a><a href="#top">{{ t.backTop }} ↑</a></div></div></footer>
  </div>
</template>
