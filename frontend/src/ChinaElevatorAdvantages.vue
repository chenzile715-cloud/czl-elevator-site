<script setup>
import { computed, ref } from 'vue'
import { elevatorComic } from './locales/elevator-comic'
import ElevatorComic from './ElevatorComic.vue'

const props = defineProps({ locale: { type: String, default: 'zh' } })
const text = computed(() => elevatorComic[props.locale] || elevatorComic.en)
const dialog = ref(null)
</script>

<template>
  <section id="china-elevator-advantages" class="china-advantages" aria-labelledby="china-advantages-title" :dir="locale === 'ar' ? 'rtl' : 'ltr'">
    <div class="china-advantages-inner">
      <div class="china-advantages-heading">
        <div>
          <p class="china-advantages-brand" dir="ltr">CZL电梯建设</p>
          <h2 id="china-advantages-title">{{ text.title }}</h2>
          <p class="china-advantages-description">{{ text.description }}</p>
        </div>
        <button class="china-advantages-open" type="button" @click="dialog.showModal()">{{ text.open }} <span aria-hidden="true">↗</span></button>
      </div>
      <ElevatorComic :text="text" :locale="locale" />
    </div>
    <dialog ref="dialog" class="china-comic-dialog" :aria-label="text.heading" @click="($event.target === dialog) && dialog.close()">
      <form method="dialog" class="china-comic-toolbar">
        <button class="china-advantages-open" autofocus>{{ text.close }} <span aria-hidden="true">×</span></button>
      </form>
      <ElevatorComic :text="text" :locale="locale" />
    </dialog>
  </section>
</template>

<style scoped>
.china-advantages { padding: clamp(48px, 7vw, 96px) var(--home-padding); background: #f3f6f8; color: #172e40; }
.china-advantages-inner { max-width: 1320px; margin-inline: auto; }
.china-advantages-heading { display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; margin-bottom: 30px; }
.china-advantages-brand { margin: 0 0 12px; color: #23659a; font-size: 13px; font-weight: 600; text-align: start; }
h2 { margin: 0; font-size: clamp(28px, 3.2vw, 44px); line-height: 1.3; font-weight: 600; }
.china-advantages-description { max-width: 760px; margin: 18px 0 0; font-size: 15px; line-height: 1.9; color: #526775; }
.china-advantages-open { display: inline-flex; align-items: center; gap: 16px; flex-shrink: 0; min-height: 44px; padding: 10px 16px; border: 1px solid #9aafbf; border-radius: 4px; background: #fff; color: #172e40; font: inherit; font-size: 14px; cursor: pointer; }
.china-advantages-open:hover { background: #e2ebf1; }
.china-comic-dialog { width: min(1500px, 96vw); max-width: 96vw; max-height: 94svh; padding: clamp(12px, 2vw, 28px); border: 0; border-radius: 12px; color: #172e40; background: #f3f6f8; overscroll-behavior: contain; }
.china-comic-dialog::backdrop { background: #061522bf; }
.china-comic-toolbar { display: flex; justify-content: flex-end; position: sticky; top: 0; z-index: 2; margin: 0 0 16px; }
@media (max-width: 700px) {
  .china-advantages-heading { flex-direction: column; align-items: flex-start; gap: 18px; margin-bottom: 22px; }
  .china-advantages-description { font-size: 14px; }
}
</style>
