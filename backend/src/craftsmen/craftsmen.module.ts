import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CraftsmenService } from './craftsmen.service';
import { CraftsmenController } from './craftsmen.controller';
import { CraftsmanEntity } from './entities/craftsman.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CraftsmanEntity])],
  controllers: [CraftsmenController],
  providers: [CraftsmenService],
  exports: [CraftsmenService],
})
export class CraftsmenModule {}
