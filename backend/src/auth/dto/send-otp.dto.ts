import { IsString, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SendOtpDto {
  @ApiProperty({ example: '07801234567', description: 'رقم الموبايل العراقي' })
  @IsString()
  @Matches(/^07\d{9}$/, { message: 'رقم الموبايل غير صحيح' })
  phone: string;
}
