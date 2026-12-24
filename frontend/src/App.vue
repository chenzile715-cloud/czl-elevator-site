<script setup>
import { sitePath } from './site-runtime'
import { messages } from './home-data'
import { useSiteLanguage } from './use-site-language'
import LanguageSwitcher from './LanguageSwitcher.vue'
import { manufacturerWordmarks } from './case-manufacturers'
import ChinaElevatorAdvantages from './ChinaElevatorAdvantages.vue'

const { locale, text, changeLanguage } = useSiteLanguage(messages)
const backgroundImage = `${import.meta.env.BASE_URL}home/leading-solutions.png`
</script>

<template>
  <div class="home-site">
    <header class="home-header">
      <a class="home-brand" :href="sitePath('/')" :aria-label="text.site">
        <span class="home-brand-mark" aria-hidden="true"><i></i><i></i><i></i></span>
        <span>{{ text.site }}<small>ELEVATOR SOLUTIONS</small></span>
      </a>
      <nav class="home-navigation" :aria-label="text.navigation">
        <a :href="sitePath('/')" aria-current="page">{{ text.home }}</a>
        <a :href="sitePath('/cases/')">{{ text.cases }}</a>
        <a :href="sitePath('/services/')">{{ text.services }}</a>
        <a class="home-consultation" :href="sitePath('/contact/')">{{ text.consultation }}</a>
      </nav>
      <LanguageSwitcher :model-value="locale" :label="text.language" dark @update:model-value="changeLanguage" />
    </header>

    <main>
      <section class="home-hero" aria-labelledby="home-title">
        <img class="home-background" :src="backgroundImage" alt="" fetchpriority="high" decoding="async">
        <div class="home-shade" aria-hidden="true"></div>
        <div class="home-content">
          <p class="home-eyebrow"><span aria-hidden="true"></span>{{ text.eyebrow }}</p>
          <h1 id="home-title"><span v-for="line in text.heading" :key="line">{{ line }}</span></h1>
          <p class="home-description">{{ text.description }}</p>
          <div class="home-actions">
            <a class="home-primary" :href="sitePath('/cases/')">{{ text.explore }}<span aria-hidden="true">↗</span></a>
            <a class="home-secondary" :href="sitePath('/services/')">{{ text.serviceAction }}<span aria-hidden="true">→</span></a>
          </div>
          <p class="home-scenarios">{{ text.scenarios }}</p>
        </div>
        <div class="home-image-caption" aria-hidden="true"><span></span>{{ text.imageCaption }}</div>
        <div class="home-bottom">
          <p class="home-statement">{{ text.statement }}<span>{{ manufacturerWordmarks }}</span></p>
          <a class="home-feature" :href="sitePath('/cases/')">
            <span class="home-feature-number" aria-hidden="true">01</span>
            <span><strong>{{ text.cases }}</strong><small>{{ text.casesDescription }}</small></span>
            <span class="home-feature-arrow" aria-hidden="true">↗</span>
          </a>
          <a class="home-feature" :href="sitePath('/services/')">
            <span class="home-feature-number" aria-hidden="true">02</span>
            <span><strong>{{ text.services }}</strong><small>{{ text.servicesDescription }}</small></span>
            <span class="home-feature-arrow" aria-hidden="true">↗</span>
          </a>
        </div>
      </section>
      <ChinaElevatorAdvantages :locale="locale" />
    </main>
  </div>
</template>
