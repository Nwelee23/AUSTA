// ظل بطاقة موحّد عبر التطبيق (RN inline style — أكثر موثوقية من classes على RN)
export const cardShadow = {
  shadowColor: '#0f172a',
  shadowOpacity: 0.07,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 5 },
  elevation: 2,
} as const;

// ظل بارز للأزرار/العناصر العائمة
export const floatShadow = {
  shadowColor: '#7f1d1d',
  shadowOpacity: 0.25,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 6 },
  elevation: 6,
} as const;

// ظل علوي لشريط التنقّل السفلي
export const navShadow = {
  shadowColor: '#0f172a',
  shadowOpacity: 0.08,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: -4 },
  elevation: 12,
} as const;

// تدرّج الهوية الأحمر (رؤوس الشاشات)
export const BRAND_GRADIENT = ['#7f1d1d', '#b91c1c', '#dc2626'] as const;
