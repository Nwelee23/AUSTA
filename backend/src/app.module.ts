import { Module, OnModuleInit } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { APP_GUARD } from '@nestjs/core';

import { AuthModule } from './auth/auth.module';
import { CraftsmenModule } from './craftsmen/craftsmen.module';
import { CategoriesModule } from './categories/categories.module';
import { BookingsModule } from './bookings/bookings.module';
import { ReviewsModule } from './reviews/reviews.module';
import { AdminModule } from './admin/admin.module';

import { UserEntity } from './users/entities/user.entity';
import { CraftsmanEntity } from './craftsmen/entities/craftsman.entity';
import { CategoryEntity } from './categories/entities/category.entity';
import { BookingEntity } from './bookings/entities/booking.entity';
import { ReviewEntity } from './reviews/entities/review.entity';

import { CategoriesService } from './categories/categories.service';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { RolesGuard } from './auth/guards/roles.guard';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      ssl: {
        rejectUnauthorized: false,
      },
      entities: [UserEntity, CraftsmanEntity, CategoryEntity, BookingEntity, ReviewEntity],
      synchronize: process.env.NODE_ENV !== 'production', // auto-migrate في التطوير فقط
      logging: process.env.NODE_ENV === 'development',
    }),

    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'uploads'),
      serveRoot: '/uploads',
    }),

    AuthModule,
    CraftsmenModule,
    CategoriesModule,
    BookingsModule,
    ReviewsModule,
    AdminModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule implements OnModuleInit {
  constructor(private categoriesService: CategoriesService) {}

  async onModuleInit() {
    // بذر الفئات الأولية عند أوّل تشغيل
    await this.categoriesService.seed();
  }
}
