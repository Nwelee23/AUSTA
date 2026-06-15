import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  ParseUUIDPipe,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { CraftsmenService } from './craftsmen.service';
import { CreateCraftsmanDto } from './dto/create-craftsman.dto';
import { UpdateCraftsmanDto } from './dto/update-craftsman.dto';
import { FilterCraftsmenDto } from './dto/filter-craftsmen.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../users/entities/user.entity';

const portfolioStorage = diskStorage({
  destination: './uploads/portfolio',
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `portfolio-${uniqueSuffix}${extname(file.originalname)}`);
  },
});

const idCardStorage = diskStorage({
  destination: './uploads/id-cards',
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `id-card-${uniqueSuffix}${extname(file.originalname)}`);
  },
});

@ApiTags('الحِرفيون')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('craftsmen')
export class CraftsmenController {
  constructor(private readonly craftsmenService: CraftsmenService) {}

  @Get()
  @ApiOperation({ summary: 'البحث عن حِرفيين مع التصفية' })
  findAll(@Query() filter: FilterCraftsmenDto) {
    return this.craftsmenService.findAll(filter);
  }

  @Get('my-profile')
  @Roles(UserRole.CRAFTSMAN)
  @ApiOperation({ summary: 'ملف الحِرفي الحالي' })
  getMyProfile(@CurrentUser('id') userId: string) {
    return this.craftsmenService.findByUser(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'ملف حِرفي بالمعرّف' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.craftsmenService.findOne(id);
  }

  @Post()
  @Roles(UserRole.CRAFTSMAN)
  @ApiOperation({ summary: 'إنشاء ملف حِرفي' })
  create(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateCraftsmanDto,
  ) {
    return this.craftsmenService.create(userId, dto);
  }

  @Patch('my-profile')
  @Roles(UserRole.CRAFTSMAN)
  @ApiOperation({ summary: 'تحديث ملف الحِرفي' })
  update(
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateCraftsmanDto,
  ) {
    return this.craftsmenService.update(userId, dto);
  }

  @Post('my-profile/portfolio')
  @Roles(UserRole.CRAFTSMAN)
  @UseInterceptors(FilesInterceptor('images', 5, { storage: portfolioStorage }))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'رفع صور الأعمال السابقة' })
  async uploadPortfolio(
    @CurrentUser('id') userId: string,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    const urls = files.map((f) => `/uploads/portfolio/${f.filename}`);
    for (const url of urls) {
      await this.craftsmenService.addPortfolioImage(userId, url);
    }
    return { message: 'تم رفع الصور بنجاح', urls };
  }

  @Post('my-profile/id-card')
  @Roles(UserRole.CRAFTSMAN)
  @UseInterceptors(FileInterceptor('image', { storage: idCardStorage }))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'رفع صورة البطاقة الوطنية' })
  async uploadIdCard(@CurrentUser('id') userId: string, @UploadedFile() file: Express.Multer.File) {
    const url = `/uploads/id-cards/${file.filename}`;
    const craftsman = await this.craftsmenService.setIdCard(userId, url, file.path);
    const message =
      craftsman.idCardNameMatch === false
        ? 'تم رفع البطاقة، لكن الاسم الموجود عليها لم يتطابق مع اسمك المسجَّل — سيتم مراجعة طلبك يدوياً'
        : 'تم رفع البطاقة بنجاح';
    return { message, url, nameMatch: craftsman.idCardNameMatch };
  }

  // ===== Admin Endpoints =====
  @Patch(':id/approve')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'توثيق الحِرفي [أدمن]' })
  approve(@Param('id', ParseUUIDPipe) id: string) {
    return this.craftsmenService.approve(id);
  }

  @Patch(':id/suspend')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'تعليق توثيق الحِرفي [أدمن]' })
  suspend(@Param('id', ParseUUIDPipe) id: string) {
    return this.craftsmenService.suspend(id);
  }
}
