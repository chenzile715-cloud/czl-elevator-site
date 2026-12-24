export const isStaticSite = import.meta.env.VITE_STATIC_SITE === 'true'
export const backendAvailable = !isStaticSite
const pageBase = isStaticSite ? import.meta.env.BASE_URL : '/'

export function sitePath(path = '/') {
  return `${pageBase}${path.replace(/^\/+/, '')}`
}

export const pagePathname = isStaticSite && window.location.pathname.startsWith(pageBase)
  ? `/${window.location.pathname.slice(pageBase.length)}`
  : window.location.pathname

export const unavailableContact = {
  zh: '線上諮詢服務暫未開通。本站目前僅供瀏覽展示，尚不接收或保存諮詢資料。',
  en: 'Online enquiries are not available yet. This website is currently for browsing only and does not receive or store enquiry details.',
  ru: 'Онлайн-запросы пока недоступны. Сайт работает только для просмотра и не принимает и не сохраняет данные запросов.',
  th: 'ยังไม่เปิดให้บริการสอบถามออนไลน์ ขณะนี้เว็บไซต์ใช้เพื่อการเข้าชมเท่านั้น และไม่รับหรือจัดเก็บข้อมูลการสอบถาม',
  ar: 'خدمة الاستفسارات عبر الإنترنت غير متاحة حاليًا. الموقع مخصص للتصفح فقط ولا يستقبل بيانات الاستفسارات أو يحفظها.',
  ms: 'Pertanyaan dalam talian belum tersedia. Laman ini kini untuk pelayaran sahaja dan tidak menerima atau menyimpan butiran pertanyaan.',
  vi: 'Dịch vụ tư vấn trực tuyến chưa hoạt động. Trang web hiện chỉ để xem và không tiếp nhận hoặc lưu thông tin tư vấn.',
}
