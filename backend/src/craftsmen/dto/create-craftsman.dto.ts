import {
  IsString,
  IsOptional,
  IsUUID,
  IsArray,
  IsNumber,
  Min,
  Max,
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

  @ApiPropertyOptional({ example: 'تركيب وصيانة الطاقة الشمسية', description: 'الاختصاص عند اختيار فئة "أخرى"' })
  @IsOptional()
  @IsString()
  @Length(2, 100)
  customSpecialty?: string;

  @ApiPropertyOptional({ example: '07801234567' })
  @IsOptional()
  @Matches(/^07\d{9}$/, { message: 'رقم واتساب غير صحيح' })
  whatsapp?: string;

  @ApiPropertyOptional({ example: 32.0 })
  @IsOptional()
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude?: number;

  @ApiPropertyOptional({ example: 44.4 })
  @IsOptional()
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude?: number;
}
