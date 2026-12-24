import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { languageDetails, navigationCopy, supportedLanguage } from './site-languages'
import { backendAvailable } from './site-runtime'

export function useSiteLanguage(dictionary, titleKey = 'pageTitle') {
  let saved
  try { saved = supportedLanguage(localStorage.getItem('elevator-language')) } catch { /* 浏览器可禁用存储 */ }
  const browserLocale = (navigator.languages || [navigator.language]).map(supportedLanguage).find(Boolean) || 'en'
  const locale = ref(saved || browserLocale)
  const text = computed(() => dictionary[locale.value] || { ...dictionary.en, ...navigationCopy[locale.value] })
  const notice = ref(false)
  let chosen = false
  let controller
  let timeout
  function changeLanguage(value) {
    if (!supportedLanguage(value)) return
    chosen = true
    locale.value = value
    notice.value = false
    try { localStorage.setItem('elevator-language', value) } catch { /* 仍然切换当前页面 */ }
  }
  watch(locale, value => {
    document.documentElement.lang = languageDetails(value).tag
    document.documentElement.dir = value === 'ar' ? 'rtl' : 'ltr'
    document.title = text.value[titleKey]
  }, { immediate: true })
  onMounted(async () => {
    if (saved || !backendAvailable) return
    controller = new AbortController()
    timeout = window.setTimeout(() => controller.abort(), 4500)
    try {
      const response = await fetch('/api/visitor-locale/', { signal: controller.signal })
      const data = await response.json()
      if (!chosen && data.source === 'ip' && supportedLanguage(data.locale)) {
        notice.value = locale.value !== data.locale
        locale.value = data.locale
      }
    } catch { /* 使用浏览器语言作为后备 */ }
    finally { clearTimeout(timeout) }
  })
  onBeforeUnmount(() => { clearTimeout(timeout); controller?.abort() })
  return { locale, text, changeLanguage, notice }
}
