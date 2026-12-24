export const siteLanguages = [
  { code: 'zh', tag: 'zh-Hant', name: '繁體中文', consultation: '歡迎諮詢' },
  { code: 'en', tag: 'en', name: 'English', consultation: 'Contact us' },
  { code: 'ru', tag: 'ru', name: 'Русский', consultation: 'Связаться' },
  { code: 'th', tag: 'th', name: 'ไทย', consultation: 'ติดต่อเรา' },
  { code: 'ar', tag: 'ar', name: 'العربية', consultation: 'تواصل معنا' },
  { code: 'ms', tag: 'ms', name: 'Bahasa Melayu', consultation: 'Hubungi kami' },
  { code: 'vi', tag: 'vi', name: 'Tiếng Việt', consultation: 'Liên hệ' },
]

export const navigationCopy = {
  ru: { site: 'Лифтовые решения', home: 'Главная', cases: 'Проекты', projects: 'Проекты', services: 'Услуги', consultation: 'Связаться с нами', language: 'Выберите язык' },
  th: { site: 'โซลูชันลิฟต์', home: 'หน้าแรก', cases: 'ผลงานโครงการ', projects: 'ผลงานโครงการ', services: 'บริการวิศวกรรม', consultation: 'ติดต่อสอบถาม', language: 'เลือกภาษา' },
  ar: { site: 'حلول المصاعد', home: 'الرئيسية', cases: 'المشاريع', projects: 'المشاريع', services: 'الخدمات الهندسية', consultation: 'تواصل معنا', language: 'اختر اللغة' },
  ms: { site: 'Penyelesaian Lif', home: 'Utama', cases: 'Projek', projects: 'Projek', services: 'Perkhidmatan', consultation: 'Hubungi kami', language: 'Pilih bahasa' },
  vi: { site: 'Giải pháp thang máy', home: 'Trang chủ', cases: 'Dự án', projects: 'Dự án', services: 'Dịch vụ kỹ thuật', consultation: 'Liên hệ tư vấn', language: 'Chọn ngôn ngữ' },
}

export function supportedLanguage(value) {
  const code = String(value || '').toLowerCase().split(/[-_]/)[0]
  return siteLanguages.some(language => language.code === code) ? code : null
}

export function languageDetails(value) {
  return siteLanguages.find(language => language.code === supportedLanguage(value)) || siteLanguages[1]
}
