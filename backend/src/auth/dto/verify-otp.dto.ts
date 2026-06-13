import { IsString, Matches, IsOptional, IsEnum, Length } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '../../users/entities/user.entity';

export class VerifyOtpDto {
  @ApiProperty({ example: '07801234567' })
  @IsString()
  @Matches(/^07[3-9]\d{8}$/, { message: 'رقم الموبايل غير صحيح' })
  phone: string;

  @ApiProperty({ example: '1234', description: 'رمز OTP (1234 في التطوير)' })
  @IsString()
  @Length(4, 4)
  code: string;

  @ApiPropertyOptional({ example: 'علي حسن', description: 'الاسم — للمستخدم الجديد فقط' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ enum: UserRole, description: 'الدور — للمستخدم الجديد فقط' })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}
