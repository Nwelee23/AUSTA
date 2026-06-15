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
      { nameAr: 'سباك', icon: '🔧', sortOrder: 1, synonyms: ['بلم', 'تصليح مواسير', 'صحي'], priceGuide: '10,000–30,000 د.ع' },
      { nameAr: 'كهربائي', icon: '⚡', sortOrder: 2, synonyms: ['كهرباجي'], priceGuide: '10,000–35,000 د.ع' },
      { nameAr: 'بنّاء', icon: '🧱', sortOrder: 3, synonyms: ['بنّاية', 'عامل بناء'], priceGuide: '25,000+ د.ع (حسب المساحة)' },
      { nameAr: 'نجّار', icon: '🪚', sortOrder: 4, synonyms: ['موبيليا', 'أثاث'], priceGuide: '15,000–80,000 د.ع' },
      { nameAr: 'صبّاغ', icon: '🎨', sortOrder: 5, synonyms: ['نقّاش', 'بوية', 'دهان'], priceGuide: '5,000–15,000 د.ع/م²' },
      { nameAr: 'مكيّفات', icon: '❄️', sortOrder: 6, synonyms: ['اير كندشن', 'مكينة بارد'], priceGuide: '15,000–50,000 د.ع' },
      { nameAr: 'حدّاد', icon: '⚙️', sortOrder: 7, synonyms: ['حدادة'], priceGuide: '10,000–40,000 د.ع' },
      { nameAr: 'دهّان سيارات', icon: '🚗', sortOrder: 8, synonyms: ['بودي سيارات', 'صبغ سيارات'], priceGuide: '50,000–250,000 د.ع' },
      { nameAr: 'معلّم بلاط', icon: '🪟', sortOrder: 9, synonyms: ['سيراميك', 'بورسلان'], priceGuide: '10,000–20,000 د.ع/م²' },
      { nameAr: 'تنظيف', icon: '🧹', sortOrder: 10, synonyms: ['جلي', 'تنظيف بيوت'], priceGuide: '15,000–40,000 د.ع' },
      { nameAr: 'حفر وحراثة', icon: '🪛', sortOrder: 11, synonyms: ['حفريات', 'سواقي'], priceGuide: '30,000+ د.ع' },
      {
        nameAr: 'صيانة مولّدات كهربائية',
        icon: '🔌',
        sortOrder: 12,
        synonyms: ['مولدة', 'امبيرات', 'مولد', 'صيانة امبير'],
        priceGuide: '15,000–50,000 د.ع',
      },
      { nameAr: 'أخرى', icon: '🔩', sortOrder: 99, synonyms: [], priceGuide: undefined },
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
