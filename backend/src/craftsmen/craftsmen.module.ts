import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CraftsmenService } from './craftsmen.service';
import { CraftsmenController } from './craftsmen.controller';
import { CraftsmanEntity } from './entities/craftsman.entity';
import { IdCardVerificationService } from './id-card-verification.service';

@Module({
  imports: [TypeOrmModule.forFeature([CraftsmanEntity])],
  controllers: [CraftsmenController],
  providers: [CraftsmenService, IdCardVerificationService],
  exports: [CraftsmenService],
})
export class CraftsmenModule {}
