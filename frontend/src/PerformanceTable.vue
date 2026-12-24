<script setup>
import { computed, ref, watch } from 'vue'
import traditionalContent from './locales/cases-zh-Hant.json' with { type: 'json' }

const props = defineProps({ records: { type: Array, required: true }, locale: { type: String, required: true }, text: { type: Object, required: true } })
const emit = defineEmits(['open'])
const equipmentType = ref('all')
const shown = ref(15)
const filtered = computed(() => props.records.filter(record => equipmentType.value === 'all' || record.equipmentType === equipmentType.value))
const title = record => props.locale === 'zh' ? traditionalContent.cases[record.id]?.title || record.title : record.titleEn || record.title
watch([() => props.records, equipmentType], () => { shown.value = 15 })
</script>

<template>
  <section class="performance-records" aria-labelledby="performance-title">
    <div class="performance-heading"><h3 id="performance-title">{{ text.performance }}</h3><span aria-live="polite">{{ filtered.length }} {{ text.performanceEntries }}</span></div>
    <p class="performance-note">{{ text.performanceNote }}</p>
    <div class="performance-filters" role="group" :aria-label="text.equipmentType">
      <button v-for="type in ['all', 'passenger', 'freight', 'escalator']" :key="type" type="button" :class="{ selected: equipmentType === type }" :aria-pressed="equipmentType === type" @click="equipmentType = type">{{ type === 'all' ? text.allEquipment : text[type] }}</button>
    </div>
    <div class="performance-scroll" tabindex="0" role="region" :aria-label="text.performance">
      <table class="performance-table">
        <thead><tr><th scope="col">{{ text.projectName }}</th><th scope="col">{{ text.equipmentType }}</th><th scope="col">{{ text.equipmentModel }}</th><th scope="col">{{ text.stopsDoors }}</th><th scope="col">{{ text.quantity }}</th></tr></thead>
        <tbody><tr v-for="record in filtered.slice(0, shown)" :key="record.id"><th scope="row"><button type="button" class="performance-project" @click="emit('open', record)">{{ title(record) }}</button></th><td>{{ text[record.equipmentType] }}</td><td><bdi>{{ record.model }}</bdi></td><td><bdi>{{ record.stopsDoors || '—' }}</bdi></td><td><bdi>{{ record.quantity }}</bdi></td></tr></tbody>
      </table>
      <p v-if="!filtered.length" class="performance-empty">{{ text.empty }}</p>
    </div>
    <div v-if="shown < filtered.length" class="load-more"><button type="button" class="outline-button" @click="shown += 15">{{ text.morePerformance }}<span aria-hidden="true">＋</span></button><small>{{ filtered.length - shown }} {{ text.remaining }}</small></div>
  </section>
</template>
