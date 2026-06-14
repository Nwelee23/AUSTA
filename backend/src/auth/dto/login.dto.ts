import { IsString, IsOptional, IsEnum, Matches, Length } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '../../users/entities/user.entity';

export class LoginDto {
  @ApiProperty({ example: '07801234567' })
  @Matches(/^07\d{9}$/, { message: 'رقم الموبايل غير صحيح' })
  phone: string;

  @ApiPropertyOptional({ example: 'محمد علي', description: 'مطلوب للمستخدم الجديد فقط' })
  @IsOptional()
  @IsString()
  @Length(2, 60)
  name?: string;

  @ApiPropertyOptional({ enum: UserRole, description: 'مطلوب للمستخدم الجديد فقط' })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}
