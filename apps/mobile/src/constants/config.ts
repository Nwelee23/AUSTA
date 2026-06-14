import { Platform } from 'react-native';
import Constants from 'expo-constants';

const API_PORT = 3000;

/**
 * يحدّد عنوان الـ Backend تلقائياً:
 * 1. متغيّر البيئة EXPO_PUBLIC_API_URL إن وُجد (الأولوية القصوى).
 * 2. على الويب: نفس مضيف الصفحة الحالية + المنفذ 3000
 *    (يعمل سواء فتحت localhost أو IP الشبكة من جهاز آخر).
 * 3. على الجهاز/المحاكي: مضيف جهاز التطوير الذي يبلّغ عنه Metro + المنفذ 3000.
 * 4. احتياطياً: localhost.
 */
function resolveApiUrl(): string {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;

  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.location?.hostname) {
    return `http://${window.location.hostname}:${API_PORT}`;
  }

  // hostUri مثل "192.168.1.5:8081" — نأخذ جزء الـ IP فقط
  const hostUri = Constants.expoConfig?.hostUri ?? Constants.expoGoConfig?.debuggerHost ?? undefined;
  const host = hostUri?.split(':')[0];
  if (host) return `http://${host}:${API_PORT}`;

  return `http://localhost:${API_PORT}`;
}

export const API_URL = resolveApiUrl();
