<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import PrivacyContent from './PrivacyContent.vue'
import { PRIVACY_VERSION } from './privacy-data'

const props = defineProps({ locale: { type: String, required: true }, text: { type: Object, required: true } })
const emit = defineEmits(['accepted'])
const dialog = ref(null)
const scrollArea = ref(null)
const reachedEnd = ref(false)
const confirming = ref(false)
const networkError = ref(false)
let previousFocus
let previousOverflow = ''
const statusText = computed(() => reachedEnd.value ? props.text.privacyReady : props.text.privacyScroll)

function checkReachedEnd() {
  const element = scrollArea.value
  if (element && element.scrollHeight - element.scrollTop - element.clientHeight <= 8) reachedEnd.value = true
}

async function resetReading() {
  reachedEnd.value = false
  await nextTick()
  if (scrollArea.value) scrollArea.value.scrollTop = 0
  checkReachedEnd()
}

async function open() {
  previousFocus = document.activeElement
  previousOverflow = document.body.style.overflow
  networkError.value = false
  dialog.value.showModal()
  document.body.style.overflow = 'hidden'
  await resetReading()
  scrollArea.value?.focus()
}

function close() {
  if (confirming.value) return
  dialog.value?.close()
  document.body.style.overflow = previousOverflow
  previousFocus?.focus()
}

async function confirm() {
  if (!reachedEnd.value || confirming.value) return
  confirming.value = true
  networkError.value = false
  try {
    const tokenResponse = await fetch('/api/inquiries/', { credentials: 'same-origin', cache: 'no-store' })
    if (!tokenResponse.ok) throw new Error('csrf')
    const { csrfToken } = await tokenResponse.json()
    const response = await fetch('/api/privacy/read/', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'X-CSRFToken': csrfToken },
      body: new URLSearchParams({ privacy_version: PRIVACY_VERSION }),
    })
    if (!response.ok) throw new Error('privacy')
    emit('accepted')
    confirming.value = false
    close()
  } catch {
    networkError.value = true
  } finally {
    confirming.value = false
  }
}

watch(() => props.locale, () => { if (dialog.value?.open) resetReading() })
onBeforeUnmount(() => { if (dialog.value?.open) document.body.style.overflow = previousOverflow })
defineExpose({ open })
</script>

<template>
  <dialog ref="dialog" class="privacy-dialog" aria-labelledby="privacy-dialog-title" @cancel.prevent="close">
    <div class="privacy-dialog-header"><h2 id="privacy-dialog-title">{{ text.privacyTitle }}</h2><button type="button" :aria-label="text.privacyClose" :disabled="confirming" @click="close">×</button></div>
    <div ref="scrollArea" class="privacy-dialog-scroll" tabindex="0" role="region" :aria-label="text.privacyTitle" @scroll="checkReachedEnd"><PrivacyContent :locale="locale" /></div>
    <div class="privacy-dialog-actions">
      <p aria-live="polite">{{ statusText }}</p>
      <p v-if="networkError" class="field-error" role="alert">{{ text.privacyNetworkError }}</p>
      <div><button type="button" class="privacy-cancel" :disabled="confirming" @click="close">{{ text.privacyCancel }}</button><button type="button" class="contact-submit" :disabled="!reachedEnd || confirming" @click="confirm"><span>{{ confirming ? text.privacyConfirming : text.privacyConfirm }}</span><span aria-hidden="true">✓</span></button></div>
    </div>
  </dialog>
</template>
