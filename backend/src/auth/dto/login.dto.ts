import { IsString, IsOptional, IsEnum, IsEmail, Length } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '../../users/entities/user.entity';

export class LoginDto {
  @ApiProperty({ example: 'user@austa.iq' })
  @IsEmail({}, { message: 'البريد الإلكتروني غير صحيح' })
  email: string;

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
