import {
  IsString,
  IsOptional,
  IsUUID,
  IsArray,
  Length,
  Matches,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCraftsmanDto {
  @ApiProperty({ example: 'سباك محترف بخبرة 10 سنوات' })
  @IsOptional()
  @IsString()
  bio?: string;

  @ApiProperty({ example: 'الكوفة', description: 'المنطقة في النجف' })
  @IsString()
  @Length(2, 100)
  district: string;

  @ApiPropertyOptional({ example: '15,000–40,000 دينار' })
  @IsOptional()
  @IsString()
  priceRange?: string;

  @ApiProperty({ example: 'uuid-of-category' })
  @IsUUID()
  categoryId: string;

  @ApiPropertyOptional({ example: '07801234567' })
  @IsOptional()
  @Matches(/^07[3-9]\d{8}$/, { message: 'رقم واتساب غير صحيح' })
  whatsapp?: string;
}
