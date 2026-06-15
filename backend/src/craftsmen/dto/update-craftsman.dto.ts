import { PartialType, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsBoolean } from 'class-validator';
import { CreateCraftsmanDto } from './create-craftsman.dto';

export class UpdateCraftsmanDto extends PartialType(CreateCraftsmanDto) {
  @ApiPropertyOptional({ description: 'متاح حالياً لاستقبال طلبات جديدة' })
  @IsOptional()
  @IsBoolean()
  isAvailable?: boolean;
}
