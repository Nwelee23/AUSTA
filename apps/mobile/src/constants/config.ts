// عنوان الـ Backend. عدّل ملف .env حسب جهازك:
// - محاكي Android: http://10.0.2.2:3000
// - جهاز حقيقي: http://<عنوان-الآي-بي-المحلي-لجهازك>:3000
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';
