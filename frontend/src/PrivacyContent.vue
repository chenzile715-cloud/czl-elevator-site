<script setup>
import { computed } from 'vue'
import { privacyCopy, PRIVACY_VERSION } from './privacy-data'

const props = defineProps({ locale: { type: String, default: 'zh' } })
const policy = computed(() => privacyCopy[props.locale] || privacyCopy.en)
</script>

<template>
  <article class="privacy-content">
    <p class="privacy-version">{{ policy.versionLabel }} {{ PRIVACY_VERSION }}</p>
    <p class="privacy-introduction">{{ policy.introduction }}</p>
    <section v-for="section in policy.sections" :key="section.title">
      <h2>{{ section.title }}</h2>
      <p v-for="paragraph in section.paragraphs" :key="paragraph">{{ paragraph }}</p>
    </section>
    <p class="privacy-contact-note">{{ policy.contactNote }}</p>
  </article>
</template>
