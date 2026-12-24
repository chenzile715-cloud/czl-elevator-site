<script setup>
defineProps({ text: { type: Object, required: true }, locale: { type: String, required: true } })
const artUrl = `${import.meta.env.BASE_URL}home/china-elevator-comic-art.png`
const illustrationStyle = (index) => ({
  backgroundImage: `url("${artUrl}")`,
  backgroundPosition: `${(index % 2) * 100}% ${Math.floor(index / 2) * 25}%`,
})
</script>

<template>
  <div class="elevator-comic" :lang="locale === 'zh' ? 'zh-Hant' : locale" :dir="locale === 'ar' ? 'rtl' : 'ltr'">
    <header class="comic-cover">
      <p dir="ltr">CZL电梯建设</p>
      <h3>{{ text.heading }}</h3>
      <p>{{ text.description }}</p>
    </header>
    <ol class="comic-panels">
      <li v-for="(panel, index) in text.panels" :key="index" class="comic-panel">
        <h4><span class="comic-number" dir="ltr">{{ String(index + 1).padStart(2, '0') }}</span>{{ panel[0] }}</h4>
        <div class="comic-art" :style="illustrationStyle(index)" aria-hidden="true">
          <span class="comic-watermark" dir="ltr">CZL电梯建设</span>
          <span class="comic-watermark comic-watermark-second" dir="ltr">CZL电梯建设</span>
        </div>
        <p class="comic-dialogue">{{ panel[1] }}</p>
      </li>
    </ol>
    <footer class="comic-footer">
      <p class="comic-conclusion">{{ text.conclusion }}</p>
      <p class="comic-note">{{ text.note }}</p>
      <p class="comic-signature" dir="ltr">CZL电梯建设</p>
    </footer>
  </div>
</template>

<style scoped>
.elevator-comic { overflow: hidden; border: 1px solid #c5d9e8; border-radius: 12px; background: #edf6ff; box-shadow: 0 12px 36px #18354b14; }
.comic-cover { padding: 28px 24px; text-align: center; background: linear-gradient(120deg, #deefff, #fff, #e0f0ff); }
.comic-cover h3 { margin: 8px 0 12px; color: #07569b; font-size: clamp(24px, 3vw, 42px); line-height: 1.3; text-wrap: balance; }
.comic-cover p { margin: 0; color: #37627f; font-size: 14px; line-height: 1.7; }
.comic-panels { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; padding: 10px; margin: 0; list-style: none; }
.comic-panel { display: flex; flex-direction: column; overflow: hidden; min-width: 0; border: 2px solid #3882bf; border-radius: 8px; background: #fff; }
.comic-panel h4 { display: flex; align-items: center; gap: 12px; min-height: 56px; padding: 10px 16px; margin: 0; background: #0963ad; color: #fff; font-size: clamp(16px, 1.6vw, 21px); line-height: 1.5; overflow-wrap: anywhere; }
.comic-number { opacity: .8; font-size: 15px; flex-shrink: 0; }
.comic-art { position: relative; aspect-ratio: 2.5; background-size: 200% 500%; background-repeat: no-repeat; }
.comic-watermark { position: absolute; left: 5%; top: 20%; transform: rotate(-18deg); color: #134f88; opacity: .23; font-size: clamp(13px, 1.5vw, 22px); font-weight: 700; white-space: nowrap; user-select: none; pointer-events: none; }
.comic-watermark-second { left: auto; right: 5%; top: auto; bottom: 18%; }
.comic-dialogue { flex: 1; margin: 0; padding: 16px 20px; border-top: 1px solid #dce8f2; color: #172e40; font-size: clamp(15px, 1.4vw, 19px); line-height: 1.7; overflow-wrap: anywhere; }
.comic-footer { padding: 22px 24px; text-align: center; }
.comic-conclusion { margin: 0 0 14px; color: #07569b; font-size: clamp(18px, 2vw, 28px); font-weight: 700; line-height: 1.5; }
.comic-note { margin: 0; font-size: 13px; line-height: 1.8; color: #526775; }
.comic-signature { margin: 14px 0 0; color: #0963ad; font-weight: 700; }
@media (max-width: 700px) {
  .comic-panels { grid-template-columns: 1fr; gap: 12px; padding: 8px; }
  .comic-cover { padding: 24px 16px; }
  .comic-panel h4 { min-height: 0; padding: 10px 14px; font-size: 18px; }
  .comic-dialogue { padding: 14px; font-size: 16px; }
  .comic-watermark { font-size: 15px; }
}
</style>
