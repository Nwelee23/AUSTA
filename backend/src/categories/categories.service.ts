import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CategoryEntity } from './entities/category.entity';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(CategoryEntity)
    private categoriesRepo: Repository<CategoryEntity>,
  ) {}

  async findAll(): Promise<CategoryEntity[]> {
    return this.categoriesRepo.find({
      where: { isActive: true },
      order: { sortOrder: 'ASC', nameAr: 'ASC' },
    });
  }

  async findOne(id: string): Promise<CategoryEntity> {
    const cat = await this.categoriesRepo.findOne({ where: { id } });
    if (!cat) throw new NotFoundException('الفئة غير موجودة');
    return cat;
  }

  async seed(): Promise<void> {
    const count = await this.categoriesRepo.count();
    if (count > 0) return; // لا تعيد البذر

    const categories = [
      { nameAr: 'سباك', icon: '🔧', sortOrder: 1 },
      { nameAr: 'كهربائي', icon: '⚡', sortOrder: 2 },
      { nameAr: 'بنّاء', icon: '🧱', sortOrder: 3 },
      { nameAr: 'نجّار', icon: '🪚', sortOrder: 4 },
      { nameAr: 'صبّاغ', icon: '🎨', sortOrder: 5 },
      { nameAr: 'مكيّفات', icon: '❄️', sortOrder: 6 },
      { nameAr: 'حدّاد', icon: '⚙️', sortOrder: 7 },
      { nameAr: 'دهّان سيارات', icon: '🚗', sortOrder: 8 },
      { nameAr: 'معلّم بلاط', icon: '🪟', sortOrder: 9 },
      { nameAr: 'تنظيف', icon: '🧹', sortOrder: 10 },
      { nameAr: 'حفر وحراثة', icon: '🪛', sortOrder: 11 },
      { nameAr: 'أخرى', icon: '🔩', sortOrder: 99 },
    ];

    await this.categoriesRepo.save(
      categories.map((c) => this.categoriesRepo.create(c)),
    );
  }
}
