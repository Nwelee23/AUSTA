import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import * as fs from 'fs';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // CORS
  app.enableCors({
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // Global Validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
    }),
  );

  // إنشاء مجلدات الرفع
  const uploadDirs = ['uploads', 'uploads/portfolio', 'uploads/id-cards', 'uploads/avatars'];
  uploadDirs.forEach((dir) => {
    const fullPath = join(process.cwd(), dir);
    if (!fs.existsSync(fullPath)) fs.mkdirSync(fullPath, { recursive: true });
  });

  // Swagger API Docs
  const config = new DocumentBuilder()
    .setTitle('أُسطى API')
    .setDescription('منصة الحِرفيين في النجف — توثيق الـ API الكامل')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('المصادقة')
    .addTag('الحِرفيون')
    .addTag('الفئات والمهن')
    .addTag('الطلبات والحجوزات')
    .addTag('التقييمات')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`🚀 أُسطى API يعمل على: http://localhost:${port}`);
  console.log(`📚 Swagger Docs: http://localhost:${port}/api`);
}
bootstrap();
