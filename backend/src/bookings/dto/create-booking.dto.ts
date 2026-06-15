import { IsString, IsUUID, IsOptional, IsDateString, IsEnum, IsBoolean, Length, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaymentMethod } from '../entities/booking.entity';

export class CreateBookingDto {
  @ApiProperty({ example: 'uuid-of-craftsman' })
  @IsUUID()
  craftsmanId: string;

  @ApiProperty({ example: 'أحتاج تصليح أنبوب ماء مكسور في الحمام' })
  @IsString()
  @Length(10, 500)
  description: string;

  @ApiProperty({ example: 'الكوفة' })
  @IsString()
  @Length(2, 100)
  district: string;

  @ApiPropertyOptional({ example: 'شارع الجامعة، بيت 45' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: 'قرب جامع الحيدرية' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  nearestLandmark?: string;

  @ApiPropertyOptional({ example: '2024-12-01T10:00:00Z' })
  @IsOptional()
  @IsDateString()
  preferredTime?: string;

  @ApiPropertyOptional({ enum: PaymentMethod, default: PaymentMethod.CASH })
  @IsOptional()
  @IsEnum(PaymentMethod)
  paymentMethod?: PaymentMethod;

  @ApiPropertyOptional({ default: false, description: 'طلب عاجل/طارئ' })
  @IsOptional()
  @IsBoolean()
  isUrgent?: boolean;
}
