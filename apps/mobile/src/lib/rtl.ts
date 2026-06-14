import { DevSettings, I18nManager } from 'react-native';

/**
 * التطبيق عربي بالكامل (RTL). نفعّل الاتجاه من اليمين لليسار مرة واحدة،
 * وإن لم يكن مفعّلاً نعيد تحميل التطبيق ليأخذ التخطيط الجديد أثره.
 */
export function ensureRTL() {
  if (!I18nManager.isRTL) {
    I18nManager.allowRTL(true);
    I18nManager.forceRTL(true);
    if (__DEV__ && typeof DevSettings?.reload === 'function') {
      DevSettings.reload();
    }
  }
}
