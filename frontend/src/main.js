import { createApp, Fragment, h } from 'vue'
import FloatingConsultation from './FloatingConsultation.vue'
import './international.css'
import { pagePathname } from './site-runtime'

function mountPage(Page) {
  createApp({
    render: () => h(Fragment, null, [h(Page), h(FloatingConsultation)]),
  }).mount('#app')
}

if (/^\/privacy(?:\/|$)/.test(pagePathname)) {
  Promise.all([import('./PrivacyPage.vue'), import('./cases.css'), import('./contact.css')]).then(([{ default: Page }]) => mountPage(Page))
} else if (/^\/contact(?:\/|$)/.test(pagePathname)) {
  Promise.all([import('./ContactPage.vue'), import('./cases.css'), import('./contact.css')]).then(([{ default: Page }]) => mountPage(Page))
} else if (/^\/services(?:\/|$)/.test(pagePathname)) {
  Promise.all([import('./ServicesPage.vue'), import('./cases.css'), import('./services.css')]).then(([{ default: Page }]) => mountPage(Page))
} else if (/^\/cases(?:\/|$)/.test(pagePathname)) {
  Promise.all([import('./CasesPage.vue'), import('./cases.css')]).then(([{ default: Page }]) => mountPage(Page))
} else {
  Promise.all([import('./App.vue'), import('./style.css')]).then(([{ default: Page }]) => mountPage(Page))
}
