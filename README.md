# أُسطى — منصة الحِرفيين في النجف 🔧

> ربط العملاء بالحِرفيين الموثوقين في النجف والعراق

## البنية التقنية

```
AUSTA/
├── apps/
│   └── mobile/          ← React Native + Expo (TypeScript)
├── backend/             ← NestJS + PostgreSQL (TypeScript)
├── docker-compose.yml   ← قاعدة البيانات محلياً
└── package.json
```

## متطلبات التشغيل

- Node.js >= 20
- Docker Desktop (لتشغيل PostgreSQL)
- Expo Go على هاتفك أو محاكي Android

## بدء التطوير

### 1. تشغيل قاعدة البيانات

```bash
npm run db:up
```

يمكنك فتح pgAdmin على: http://localhost:5050  
- Email: `admin@austa.iq`  
- Password: `admin123`

### 2. تشغيل الـ Backend

```bash
cd backend
npm install
npm run start:dev
```

API متاح على: http://localhost:3000

### 3. تشغيل تطبيق الموبايل

```bash
cd apps/mobile
npm install
npx expo start
```

امسح QR بـ Expo Go أو اضغط `a` للمحاكي.

## متغيرات البيئة

انسخ `.env.example` إلى `.env` في مجلد `backend/`.

## API Docs

بعد تشغيل الـ Backend: http://localhost:3000/api (Swagger)
