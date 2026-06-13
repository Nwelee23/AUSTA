import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ReviewEntity } from './entities/review.entity';
import { BookingEntity, BookingStatus } from '../bookings/entities/booking.entity';
import { CraftsmenService } from '../craftsmen/craftsmen.service';
import { IsInt, IsOptional, IsString, IsUUID, Max, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateReviewDto {
  @ApiProperty() @IsUUID() bookingId: string;
  @ApiProperty({ minimum: 1, maximum: 5 }) @IsInt() @Min(1) @Max(5) rating: number;
  @ApiPropertyOptional() @IsOptional() @IsString() comment?: string;
}

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(ReviewEntity)
    private reviewsRepo: Repository<ReviewEntity>,
    @InjectRepository(BookingEntity)
    private bookingsRepo: Repository<BookingEntity>,
    private craftsmenService: CraftsmenService,
  ) {}

  async create(clientId: string, dto: CreateReviewDto): Promise<ReviewEntity> {
    const booking = await this.bookingsRepo.findOne({
      where: { id: dto.bookingId, clientId },
      relations: { craftsman: true, review: true },
    });
    if (!booking) throw new NotFoundException('الطلب غير موجود');
    if (booking.status !== BookingStatus.COMPLETED) {
      throw new BadRequestException('يمكن التقييم فقط بعد إتمام الخدمة');
    }
    if (booking.review) {
      throw new BadRequestException('لقد قيّمت هذا الطلب بالفعل');
    }

    const review = this.reviewsRepo.create({
      bookingId: dto.bookingId,
      clientId,
      craftsmanId: booking.craftsman.id,
      rating: dto.rating,
      comment: dto.comment,
    });
    const saved = await this.reviewsRepo.save(review);

    // تحديث متوسط تقييم الحِرفي
    await this.updateCraftsmanRating(booking.craftsman.id);

    return saved;
  }

  private async updateCraftsmanRating(craftsmanId: string): Promise<void> {
    const result = await this.reviewsRepo
      .createQueryBuilder('r')
      .select('AVG(r.rating)', 'avg')
      .addSelect('COUNT(r.id)', 'count')
      .where('r.craftsmanId = :craftsmanId', { craftsmanId })
      .getRawOne();

    await this.craftsmenService.updateRating(
      craftsmanId,
      parseFloat(result.avg) || 0,
      parseInt(result.count) || 0,
    );
  }

  async findByCraftsman(craftsmanId: string): Promise<ReviewEntity[]> {
    return this.reviewsRepo.find({
      where: { craftsmanId },
      relations: { client: true },
      order: { createdAt: 'DESC' },
    });
  }
}
