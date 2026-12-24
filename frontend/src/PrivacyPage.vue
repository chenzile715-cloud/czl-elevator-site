<script setup>
import { sitePath } from './site-runtime'
import PrivacyContent from './PrivacyContent.vue'
import { contactCopy } from './contact-data'
import { useSiteLanguage } from './use-site-language'
import LanguageSwitcher from './LanguageSwitcher.vue'

const policyDictionary = Object.fromEntries(Object.entries(contactCopy).map(([locale, copy]) => [locale, { ...copy, pageTitle: copy.privacyTitle }]))
const { locale, text, changeLanguage } = useSiteLanguage(policyDictionary)
</script>

<template>
  <div class="contact-site">
    <header class="site-header">
      <a class="site-brand" :href="sitePath('/')" :aria-label="text.site"><span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i></span><span>{{ text.site }}<small>ELEVATOR SOLUTIONS</small></span></a>
      <nav class="site-nav" :aria-label="text.privacyTitle"><a :href="sitePath('/')">{{ text.home }}</a><a :href="sitePath('/contact/')">{{ text.consultation }}</a><a :href="sitePath('/privacy/')" class="current" aria-current="page">{{ text.privacyTitle }}</a></nav>
      <LanguageSwitcher :model-value="locale" :label="text.language" @update:model-value="changeLanguage" />
    </header>
    <main class="privacy-page page-width"><h1>{{ text.privacyTitle }}</h1><PrivacyContent :locale="locale" /><a class="contact-cases" :href="sitePath('/contact/')">{{ text.consultation }}<span aria-hidden="true">→</span></a></main>
  </div>
</template>
