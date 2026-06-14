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
    const categories = [
      { nameAr: 'سباك', icon: '🔧', sortOrder: 1, synonyms: ['بلم', 'تصليح مواسير', 'صحي'] },
      { nameAr: 'كهربائي', icon: '⚡', sortOrder: 2, synonyms: ['كهرباجي'] },
      { nameAr: 'بنّاء', icon: '🧱', sortOrder: 3, synonyms: ['بنّاية', 'عامل بناء'] },
      { nameAr: 'نجّار', icon: '🪚', sortOrder: 4, synonyms: ['موبيليا', 'أثاث'] },
      { nameAr: 'صبّاغ', icon: '🎨', sortOrder: 5, synonyms: ['نقّاش', 'بوية', 'دهان'] },
      { nameAr: 'مكيّفات', icon: '❄️', sortOrder: 6, synonyms: ['اير كندشن', 'مكينة بارد'] },
      { nameAr: 'حدّاد', icon: '⚙️', sortOrder: 7, synonyms: ['حدادة'] },
      { nameAr: 'دهّان سيارات', icon: '🚗', sortOrder: 8, synonyms: ['بودي سيارات', 'صبغ سيارات'] },
      { nameAr: 'معلّم بلاط', icon: '🪟', sortOrder: 9, synonyms: ['سيراميك', 'بورسلان'] },
      { nameAr: 'تنظيف', icon: '🧹', sortOrder: 10, synonyms: ['جلي', 'تنظيف بيوت'] },
      { nameAr: 'حفر وحراثة', icon: '🪛', sortOrder: 11, synonyms: ['حفريات', 'سواقي'] },
      {
        nameAr: 'صيانة مولّدات كهربائية',
        icon: '🔌',
        sortOrder: 12,
        synonyms: ['مولدة', 'امبيرات', 'مولد', 'صيانة امبير'],
      },
      { nameAr: 'أخرى', icon: '🔩', sortOrder: 99, synonyms: [] },
    ];

    for (const data of categories) {
      const existing = await this.categoriesRepo.findOne({ where: { nameAr: data.nameAr } });
      if (existing) {
        Object.assign(existing, data);
        await this.categoriesRepo.save(existing);
      } else {
        await this.categoriesRepo.save(this.categoriesRepo.create(data));
      }
    }
  }
}
