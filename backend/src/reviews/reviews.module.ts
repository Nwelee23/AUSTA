import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReviewsService } from './reviews.service';
import { ReviewsController } from './reviews.controller';
import { ReviewEntity } from './entities/review.entity';
import { BookingEntity } from '../bookings/entities/booking.entity';
import { CraftsmenModule } from '../craftsmen/craftsmen.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ReviewEntity, BookingEntity]),
    CraftsmenModule,
  ],
  controllers: [ReviewsController],
  providers: [ReviewsService],
})
export class ReviewsModule {}
