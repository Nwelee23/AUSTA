import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CraftsmanEntity } from './entities/craftsman.entity';
import { UserEntity } from '../users/entities/user.entity';
import { CreateCraftsmanDto } from './dto/create-craftsman.dto';
import { UpdateCraftsmanDto } from './dto/update-craftsman.dto';
import { FilterCraftsmenDto } from './dto/filter-craftsmen.dto';
import { IdCardVerificationService } from './id-card-verification.service';

@Injectable()
export class CraftsmenService {
  constructor(
    @InjectRepository(CraftsmanEntity)
    private craftsmenRepo: Repository<CraftsmanEntity>,
    private idCardVerificationService: IdCardVerificationService,
  ) {}

  async create(userId: string, dto: CreateCraftsmanDto): Promise<CraftsmanEntity> {
    const existing = await this.craftsmenRepo.findOne({ where: { userId } });
    if (existing) throw new BadRequestException('لديك ملف حِرفي بالفعل');

    const craftsman = this.craftsmenRepo.create({ ...dto, userId });
    return this.craftsmenRepo.save(craftsman);
  }

  async findAll(filter: FilterCraftsmenDto): Promise<{ data: CraftsmanEntity[]; total: number }> {
    const query = this.craftsmenRepo
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.user', 'user')
      .leftJoinAndSelect('c.category', 'category')
      .where('c.isApproved = :approved', { approved: true })
      .andWhere('c.isAvailable = :available', { available: true });

    if (filter.categoryId) {
      query.andWhere('c.categoryId = :categoryId', { categoryId: filter.categoryId });
    }
    if (filter.district) {
      query.andWhere('c.district ILIKE :district', { district: `%${filter.district}%` });
    }
    if (filter.search) {
      query.andWhere(
        '(user.name ILIKE :search OR c.bio ILIKE :search OR category.nameAr ILIKE :search OR category.synonyms ILIKE :search)',
        { search: `%${filter.search}%` },
      );
    }

    query
      .orderBy('c.ratingAvg', 'DESC')
      .addOrderBy('c.ratingCount', 'DESC')
      .skip((filter.page - 1) * filter.limit)
      .take(filter.limit);

    const [data, total] = await query.getManyAndCount();
    return { data, total };
  }

  async findOne(id: string): Promise<CraftsmanEntity> {
    const craftsman = await this.craftsmenRepo.findOne({
      where: { id },
      relations: { user: true, category: true, reviews: { client: true } },
    });
    if (!craftsman) throw new NotFoundException('الحِرفي غير موجود');
    return craftsman;
  }

  async findByUser(userId: string): Promise<CraftsmanEntity> {
    const craftsman = await this.craftsmenRepo.findOne({
      where: { userId },
      relations: { user: true, category: true },
    });
    if (!craftsman) throw new NotFoundException('لم يتم إنشاء ملف حِرفي بعد');
    return craftsman;
  }

  async update(userId: string, dto: UpdateCraftsmanDto): Promise<CraftsmanEntity> {
    const craftsman = await this.craftsmenRepo.findOne({ where: { userId } });
    if (!craftsman) throw new NotFoundException('الحِرفي غير موجود');
    Object.assign(craftsman, dto);
    return this.craftsmenRepo.save(craftsman);
  }

  async addPortfolioImage(userId: string, imageUrl: string): Promise<CraftsmanEntity> {
    const craftsman = await this.craftsmenRepo.findOne({ where: { userId } });
    if (!craftsman) throw new NotFoundException('الحِرفي غير موجود');
    craftsman.portfolioUrls = [...(craftsman.portfolioUrls || []), imageUrl];
    return this.craftsmenRepo.save(craftsman);
  }

  async setIdCard(userId: string, imageUrl: string, imagePath: string): Promise<CraftsmanEntity> {
    const craftsman = await this.craftsmenRepo.findOne({ where: { userId }, relations: { user: true } });
    if (!craftsman) throw new NotFoundException('الحِرفي غير موجود');

    craftsman.idCardUrl = imageUrl;

    const ocrText = await this.idCardVerificationService.extractText(imagePath);
    craftsman.idCardOcrText = ocrText;
    craftsman.idCardNameMatch = ocrText
      ? this.idCardVerificationService.namesMatch(ocrText, craftsman.user.name)
      : null;

    return this.craftsmenRepo.save(craftsman);
  }

  // للأدمن فقط
  async approve(id: string): Promise<CraftsmanEntity> {
    const craftsman = await this.craftsmenRepo.findOne({ where: { id } });
    if (!craftsman) throw new NotFoundException('الحِرفي غير موجود');
    craftsman.isApproved = true;
    return this.craftsmenRepo.save(craftsman);
  }

  // للأدمن فقط
  async suspend(id: string): Promise<CraftsmanEntity> {
    const craftsman = await this.craftsmenRepo.findOne({ where: { id } });
    if (!craftsman) throw new NotFoundException('الحِرفي غير موجود');
    craftsman.isApproved = false;
    return this.craftsmenRepo.save(craftsman);
  }

  async updateRating(craftsmanId: string, avg: number, count: number): Promise<void> {
    await this.craftsmenRepo.update(craftsmanId, { ratingAvg: avg, ratingCount: count });
  }
}
