import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminController } from './admin.controller';
import { UserEntity } from '../users/entities/user.entity';
import { CraftsmanEntity } from '../craftsmen/entities/craftsman.entity';
import { BookingEntity } from '../bookings/entities/booking.entity';

@Module({
  imports: [TypeOrmModule.forFeature([UserEntity, CraftsmanEntity, BookingEntity])],
  controllers: [AdminController],
})
export class AdminModule {}
