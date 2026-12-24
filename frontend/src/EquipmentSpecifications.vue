<script setup>
defineProps({ records: { type: Array, required: true }, text: { type: Object, required: true } })
</script>

<template>
  <div class="equipment-specifications">
    <h3>{{ text.specifications }}</h3>
    <div class="specification-scroll" tabindex="0" role="region" :aria-label="text.specifications">
      <table class="specification-table">
        <thead><tr><th scope="col">{{ text.equipmentType }}</th><th scope="col">{{ text.equipmentModel }}</th><th scope="col">{{ text.stopsDoors }}</th><th scope="col">{{ text.quantity }}</th></tr></thead>
        <tbody><tr v-for="(record, index) in records" :key="index"><td>{{ text[record.equipmentType] }}</td><td><bdi>{{ record.model || '—' }}</bdi></td><td><bdi>{{ record.stopsDoors || '—' }}</bdi></td><td><bdi>{{ record.quantity }}</bdi></td></tr></tbody>
      </table>
    </div>
  </div>
</template>
