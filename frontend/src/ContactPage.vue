<script setup>
import { sitePath, backendAvailable, unavailableContact } from './site-runtime'
import { computed, nextTick, reactive, ref } from 'vue'
import { contactCopy } from './contact-data'
import { useSiteLanguage } from './use-site-language'
import PrivacyDialog from './PrivacyDialog.vue'
import { PRIVACY_VERSION } from './privacy-data'
import LanguageSwitcher from './LanguageSwitcher.vue'

const { locale, text, changeLanguage } = useSiteLanguage(contactCopy)
const fields = ['contact_name', 'email', 'whatsapp', 'country', 'project_name', 'project_address', 'quantity']
const emptyForm = () => Object.fromEntries(fields.map(field => [field, '']))
const form = reactive(emptyForm())
const fieldErrors = ref({})
const requestError = ref('')
const submitting = ref(false)
const submitted = ref(null)
const formElement = ref(null)
const successElement = ref(null)
const privacyDialog = ref(null)
const privacyRead = ref(false)
const privacyAccepted = ref(false)
const contactError = computed(() => fieldErrors.value.__all__ ? text.value.contactRequired : '')
const requestMessage = computed(() => requestError.value ? text.value[requestError.value] : '')
const privacyError = computed(() => fieldErrors.value.privacy_accepted || fieldErrors.value.privacy_version)

function acceptPrivacy() {
  privacyRead.value = true
  privacyAccepted.value = true
  clearErrors('privacy_accepted')
  clearErrors('privacy_version')
}

function clearErrors(field) {
  delete fieldErrors.value[field]
  if (field === 'email' || field === 'whatsapp') delete fieldErrors.value.__all__
  requestError.value = ''
}

async function submit() {
  if (!backendAvailable || submitting.value) return
  fieldErrors.value = {}
  requestError.value = ''
  if (!privacyRead.value || !privacyAccepted.value) {
    fieldErrors.value = { privacy_accepted: true }
    privacyDialog.value?.open()
    return
  }
  const values = Object.fromEntries(fields.map(field => [field, String(form[field]).trim()]))
  if (!values.email && !values.whatsapp) {
    fieldErrors.value = { __all__: true }
    return
  }
  submitting.value = true
  try {
    const tokenResponse = await fetch('/api/inquiries/', { credentials: 'same-origin', cache: 'no-store' })
    if (!tokenResponse.ok) throw new Error('requestError')
    const { csrfToken } = await tokenResponse.json()
    const response = await fetch('/api/inquiries/', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'X-CSRFToken': csrfToken },
      body: new URLSearchParams({ ...values, language: locale.value, privacy_accepted: 'true', privacy_version: PRIVACY_VERSION }),
    })
    if (response.status === 403) throw new Error('csrfError')
    const result = await response.json()
    if (response.status === 400 && result.errors) {
      fieldErrors.value = result.errors
      if (result.errors.privacy_accepted || result.errors.privacy_version) {
        privacyRead.value = false
        privacyAccepted.value = false
      }
      await nextTick()
      formElement.value?.querySelector('[aria-invalid="true"]')?.focus()
      return
    }
    if (!response.ok || !result.id) throw new Error('requestError')
    submitted.value = { ...values, id: result.id }
    await nextTick()
    successElement.value?.focus()
  } catch (error) {
    requestError.value = error.message === 'csrfError' ? 'csrfError' : 'requestError'
  } finally {
    submitting.value = false
  }
}

async function startAnother() {
  submitted.value = null
  fieldErrors.value = {}
  requestError.value = ''
  privacyRead.value = false
  privacyAccepted.value = false
  Object.assign(form, emptyForm())
  await nextTick()
  formElement.value?.querySelector('input')?.focus()
}
</script>

<template>
  <div class="contact-site">
    <header class="site-header">
      <a class="site-brand" :href="sitePath('/')" :aria-label="text.site"><span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i></span><span>{{ text.site }}<small>ELEVATOR SOLUTIONS</small></span></a>
      <nav class="site-nav" :aria-label="text.consultation"><a :href="sitePath('/')">{{ text.home }}</a><a :href="sitePath('/cases/')">{{ text.cases }}</a><a :href="sitePath('/services/')">{{ text.services }}</a><a class="current" :href="sitePath('/contact/')" aria-current="page">{{ text.consultation }}</a></nav>
      <LanguageSwitcher :model-value="locale" :label="text.language" @update:model-value="changeLanguage" />
    </header>

    <main class="contact-main page-width">
      <section class="contact-intro" aria-labelledby="contact-heading">
        <p class="section-kicker">{{ text.eyebrow }}</p>
        <h1 id="contact-heading"><span v-for="line in text.heading" :key="line">{{ line }}</span></h1>
        <p class="contact-lead">{{ backendAvailable ? text.introduction : (unavailableContact[locale] || unavailableContact.en) }}</p>
        <div v-if="backendAvailable" class="contact-steps"><div v-for="(step, index) in text.steps" :key="index"><span>0{{ index + 1 }}</span><div><h2>{{ step[0] }}</h2><p>{{ step[1] }}</p></div></div></div>
        <a class="contact-cases" :href="sitePath('/cases/')">{{ text.cases }}<span aria-hidden="true">↗</span></a>
      </section>

      <section id="consultation-form" class="contact-panel" tabindex="-1" :aria-label="text.formTitle">
        <div v-if="!backendAvailable" class="contact-panel-heading" role="status">
          <h2>{{ text.formTitle }}</h2>
          <p>{{ unavailableContact[locale] || unavailableContact.en }}</p>
          <a class="contact-cases" :href="sitePath('/cases/')">{{ text.cases }} <span aria-hidden="true">↗</span></a>
        </div>
        <template v-else-if="!submitted">
          <div class="contact-panel-heading"><span class="contact-panel-number">01 / ENQUIRY</span><h2>{{ text.formTitle }}</h2><p>{{ text.formIntro }}</p></div>
          <form ref="formElement" class="contact-form" :aria-busy="submitting" @submit.prevent="submit">
            <fieldset class="contact-fields" :disabled="submitting">
              <div class="contact-field">
                <label for="contact-name">{{ text.contact_name }} <span class="required-mark">*</span></label>
                <input id="contact-name" v-model="form.contact_name" name="contact_name" type="text" autocomplete="name" required maxlength="150" :placeholder="text.contactPlaceholder" :aria-invalid="!!fieldErrors.contact_name" :aria-describedby="fieldErrors.contact_name ? 'contact-name-error' : undefined" @input="clearErrors('contact_name')">
                <p v-if="fieldErrors.contact_name" id="contact-name-error" class="field-error">{{ text.validation.contact_name }}</p>
              </div>

              <fieldset class="contact-methods">
                <legend>{{ text.contactGroup }} <span class="required-mark">*</span></legend>
                <p id="contact-method-hint" class="contact-hint">{{ text.contactHint }}</p>
                <div class="contact-form-row">
                  <div class="contact-field">
                    <label for="contact-email">{{ text.email }}</label>
                    <input id="contact-email" v-model="form.email" name="email" type="email" autocomplete="email" maxlength="254" :required="!form.whatsapp.trim()" :placeholder="text.emailPlaceholder" :aria-invalid="!!fieldErrors.email || !!contactError" :aria-describedby="fieldErrors.email ? 'email-error' : 'contact-method-hint'" @input="clearErrors('email')">
                    <p v-if="fieldErrors.email" id="email-error" class="field-error">{{ text.validation.email }}</p>
                  </div>
                  <div class="contact-field">
                    <label for="contact-whatsapp">{{ text.whatsapp }}</label>
                    <input id="contact-whatsapp" v-model="form.whatsapp" name="whatsapp" type="tel" autocomplete="tel" maxlength="40" :required="!form.email.trim()" :placeholder="text.whatsappPlaceholder" :aria-invalid="!!fieldErrors.whatsapp || !!contactError" :aria-describedby="fieldErrors.whatsapp ? 'whatsapp-error' : 'whatsapp-hint'" @input="clearErrors('whatsapp')">
                    <p v-if="fieldErrors.whatsapp" id="whatsapp-error" class="field-error">{{ text.validation.whatsapp }}</p>
                  </div>
                </div>
                <p id="whatsapp-hint" class="contact-hint">{{ text.whatsappHint }}</p>
                <p v-if="contactError" class="field-error" role="alert">{{ contactError }}</p>
              </fieldset>

              <div class="contact-form-row">
                <div class="contact-field">
                  <label for="contact-country">{{ text.country }} <span class="required-mark">*</span></label>
                  <input id="contact-country" v-model="form.country" name="country" type="text" autocomplete="country-name" required maxlength="100" :placeholder="text.countryPlaceholder" :aria-invalid="!!fieldErrors.country" :aria-describedby="fieldErrors.country ? 'country-error' : undefined" @input="clearErrors('country')">
                  <p v-if="fieldErrors.country" id="country-error" class="field-error">{{ text.validation.country }}</p>
                </div>
                <div class="contact-field">
                  <label for="contact-quantity">{{ text.quantity }} <span class="required-mark">*</span></label>
                  <input id="contact-quantity" v-model="form.quantity" name="quantity" type="number" inputmode="numeric" required min="1" max="2147483647" step="1" :placeholder="text.quantityPlaceholder" :aria-invalid="!!fieldErrors.quantity" :aria-describedby="fieldErrors.quantity ? 'quantity-error' : undefined" @input="clearErrors('quantity')">
                  <p v-if="fieldErrors.quantity" id="quantity-error" class="field-error">{{ text.validation.quantity }}</p>
                </div>
              </div>

              <div class="contact-field">
                <label for="contact-project">{{ text.project_name }} <span class="required-mark">*</span></label>
                <input id="contact-project" v-model="form.project_name" name="project_name" type="text" required maxlength="200" :placeholder="text.projectPlaceholder" :aria-invalid="!!fieldErrors.project_name" :aria-describedby="fieldErrors.project_name ? 'project-error' : undefined" @input="clearErrors('project_name')">
                <p v-if="fieldErrors.project_name" id="project-error" class="field-error">{{ text.validation.project_name }}</p>
              </div>

              <div class="contact-field">
                <label for="contact-address">{{ text.project_address }} <span class="required-mark">*</span></label>
                <input id="contact-address" v-model="form.project_address" name="project_address" type="text" required maxlength="500" :placeholder="text.addressPlaceholder" :aria-invalid="!!fieldErrors.project_address" :aria-describedby="fieldErrors.project_address ? 'address-error' : undefined" @input="clearErrors('project_address')">
                <p v-if="fieldErrors.project_address" id="address-error" class="field-error">{{ text.validation.project_address }}</p>
              </div>

              <div class="privacy-agreement">
                <button class="privacy-open" type="button" @click="privacyDialog.open()">{{ text.privacyOpen }} <span aria-hidden="true">↗</span></button>
                <p id="privacy-hint" class="contact-hint">{{ text.privacyHint }}</p>
                <label class="privacy-checkbox"><input v-model="privacyAccepted" type="checkbox" name="privacy_accepted" required :disabled="!privacyRead" :aria-invalid="!!privacyError" aria-describedby="privacy-hint" @change="clearErrors('privacy_accepted')"><span>{{ text.privacyConsent }}</span></label>
                <p v-if="privacyError" class="field-error" role="alert">{{ text.privacyError }}</p>
              </div>

              <p v-if="requestMessage" class="contact-request-error" role="alert">{{ requestMessage }}</p>
              <button class="contact-submit" type="submit" :disabled="!privacyAccepted || !privacyRead"><span>{{ submitting ? text.submitting : text.submit }}</span><span aria-hidden="true">{{ submitting ? '…' : '↗' }}</span></button>
              <p class="contact-use-note">{{ text.useNote }}</p>
            </fieldset>
          </form>
        </template>

        <div v-else ref="successElement" class="contact-success" tabindex="-1" role="status">
          <span class="contact-success-mark" aria-hidden="true">✓</span>
          <h2>{{ text.successTitle }}</h2>
          <p>{{ text.successText }}</p>
          <div class="contact-reference">{{ text.reference }} <strong>#{{ String(submitted.id).padStart(6, '0') }}</strong></div>
          <table class="contact-summary"><tbody><tr v-for="field in fields" :key="field"><th scope="row">{{ text[field] }}</th><td>{{ submitted[field] || text.empty }}</td></tr></tbody></table>
          <button class="contact-submit" type="button" @click="startAnother"><span>{{ text.another }}</span><span aria-hidden="true">＋</span></button>
          <a class="contact-back" :href="sitePath('/')">{{ text.back }} →</a>
        </div>
      </section>
    </main>
    <footer class="contact-footer page-width"><span>{{ text.footer }}</span><a :href="sitePath('/privacy/')">{{ text.privacyTitle }}</a><a :href="sitePath('/')">{{ text.home }} ↗</a></footer>
    <PrivacyDialog v-if="backendAvailable" ref="privacyDialog" :locale="locale" :text="text" @accepted="acceptPrivacy" />
  </div>
</template>
