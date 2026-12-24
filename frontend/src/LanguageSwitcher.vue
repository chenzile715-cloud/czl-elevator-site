<script setup>
import { siteLanguages } from './site-languages'

defineProps({ modelValue: { type: String, required: true }, label: { type: String, required: true }, dark: Boolean })
const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <label class="site-language-selector" :class="{ 'on-dark': dark }">
    <svg class="language-globe" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18Z" /></svg>
    <select :value="modelValue" :aria-label="label" dir="ltr" @change="emit('update:modelValue', $event.target.value)">
      <option v-for="language in siteLanguages" :key="language.code" :value="language.code" :lang="language.tag" :dir="language.code === 'ar' ? 'rtl' : 'ltr'">{{ language.name }}</option>
    </select>
    <svg class="language-chevron" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="m3 4.5 3 3 3-3" /></svg>
  </label>
</template>

<style scoped>
.site-language-selector { position: relative; display: inline-flex; align-items: center; flex-shrink: 0; width: 152px; min-height: 42px; color: #294d40; border: 1px solid #d4ded5; border-radius: 6px; background: #fff; direction: ltr; }
.site-language-selector select { appearance: none; box-sizing: border-box; width: 100%; min-width: 0; min-height: 42px; margin: 0; border: 0; border-radius: inherit; padding: 8px 24px 8px 33px; background: transparent; color: inherit; font: inherit; font-size: 12px; line-height: 1.5; cursor: pointer; }
.site-language-selector select:focus-visible { outline: 2px solid #b99c65; outline-offset: 3px; }
.site-language-selector option { background: #fff; color: #203b36; }
.language-globe { position: absolute; left: 11px; width: 16px; height: 16px; stroke: currentColor; stroke-width: 1.5; pointer-events: none; }
.language-chevron { position: absolute; right: 8px; width: 12px; height: 12px; stroke: currentColor; stroke-width: 1.5; pointer-events: none; }
.site-language-selector.on-dark { background: #14262d70; border-color: #ffffff40; color: #f5f4f0; }
@media (max-width: 700px) {
  .site-language-selector { width: 132px; min-height: 40px; }
  .site-language-selector select { min-height: 40px; font-size: 11px; padding-inline: 28px 21px; }
  .language-globe { left: 8px; width: 15px; height: 15px; }
}
</style>
