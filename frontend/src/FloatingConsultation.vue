<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { languageDetails } from './site-languages'
import { pagePathname, sitePath } from './site-runtime'

const isContactPage = /^\/contact(?:\/|$)/.test(pagePathname)
const language = ref(document.documentElement.lang)
const label = computed(() => languageDetails(language.value).consultation)
const href = isContactPage ? '#consultation-form' : sitePath('/contact/#consultation-form')
let languageObserver

function focusForm(event) {
  if (!isContactPage) return
  const panel = document.getElementById('consultation-form')
  if (!panel) return
  event?.preventDefault()
  panel.focus({ preventScroll: true })
  panel.scrollIntoView({ block: 'start' })
}

onMounted(() => {
  language.value = document.documentElement.lang
  languageObserver = new MutationObserver(() => {
    language.value = document.documentElement.lang
  })
  languageObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] })
  if (isContactPage && window.location.hash === '#consultation-form') focusForm()
})

onBeforeUnmount(() => languageObserver?.disconnect())
</script>

<template>
  <a class="floating-consultation" :href="href" :aria-label="label" @click="focusForm">
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" focusable="false">
      <path d="M27 15a11 11 0 0 1-11 11h-3l-7 3 1.5-7A11 11 0 1 1 27 15Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
      <circle cx="11" cy="15" r="1.3" fill="currentColor" />
      <circle cx="16" cy="15" r="1.3" fill="currentColor" />
      <circle cx="21" cy="15" r="1.3" fill="currentColor" />
    </svg>
    <span>{{ label }}</span>
  </a>
</template>

<style scoped>
.floating-consultation {
  position: fixed;
  right: max(24px, env(safe-area-inset-right));
  bottom: calc(24px + env(safe-area-inset-bottom));
  z-index: 20;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  box-sizing: border-box;
  width: 80px;
  height: 80px;
  padding: 10px 5px;
  border: 1px solid #ffffff40;
  border-radius: 18px;
  background: #294d40;
  color: #fff;
  box-shadow: 0 6px 24px #102b3540;
  font-family: inherit;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: 0;
  text-decoration: none;
  text-align: center;
  transition: background .2s, transform .2s, box-shadow .2s;
}
.floating-consultation svg { display: block; width: 31px; height: 31px; flex-shrink: 0; }
.floating-consultation:hover { background: #1c3a2f; transform: translateY(-3px); box-shadow: 0 9px 28px #102b3550; }
.floating-consultation:focus-visible { outline: 3px solid #c8ae79; outline-offset: 4px; }
@media (max-width: 700px) {
  .floating-consultation {
    right: max(12px, env(safe-area-inset-right));
    bottom: calc(16px + env(safe-area-inset-bottom));
    width: 68px;
    height: 68px;
    gap: 4px;
    border-radius: 15px;
    font-size: 11px;
  }
  .floating-consultation svg { width: 27px; height: 27px; }
}
@media (prefers-reduced-motion: reduce) {
  .floating-consultation { transition: none; }
  .floating-consultation:hover { transform: none; }
}
</style>
