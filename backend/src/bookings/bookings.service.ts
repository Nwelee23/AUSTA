import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BookingEntity, BookingStatus } from './entities/booking.entity';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UserRole } from '../users/entities/user.entity';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(BookingEntity)
    private bookingsRepo: Repository<BookingEntity>,
  ) {}

  async create(clientId: string, dto: CreateBookingDto): Promise<BookingEntity> {
    const booking = this.bookingsRepo.create({
      ...dto,
      clientId,
      preferredTime: dto.preferredTime ? new Date(dto.preferredTime) : undefined,
    });
    return this.bookingsRepo.save(booking);
  }

  async findMyBookings(userId: string, role: UserRole): Promise<BookingEntity[]> {
    const where =
      role === UserRole.CLIENT
        ? { clientId: userId }
        : { craftsman: { userId } };

    return this.bookingsRepo.find({
      where,
      relations: { craftsman: { user: true, category: true }, client: true, review: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, userId: string, role: UserRole): Promise<BookingEntity> {
    const booking = await this.bookingsRepo.findOne({
      where: { id },
      relations: { craftsman: { user: true, category: true }, client: true, review: true },
    });
    if (!booking) throw new NotFoundException('الطلب غير موجود');

    if (
      role !== UserRole.ADMIN &&
      booking.clientId !== userId &&
      booking.craftsman?.userId !== userId
    ) {
      throw new ForbiddenException('ليس لديك صلاحية');
    }
    return booking;
  }

  async updateStatus(
    id: string,
    userId: string,
    status: BookingStatus,
    rejectionReason?: string,
  ): Promise<BookingEntity> {
    const booking = await this.bookingsRepo.findOne({
      where: { id },
      relations: { craftsman: true },
    });
    if (!booking) throw new NotFoundException('الطلب غير موجود');

    if (
      [BookingStatus.ACCEPTED, BookingStatus.REJECTED].includes(status) &&
      booking.craftsman?.userId !== userId
    ) {
      throw new ForbiddenException('فقط الحِرفي يستطيع قبول/رفض الطلب');
    }

    if (status === BookingStatus.CANCELLED && booking.clientId !== userId) {
      throw new ForbiddenException('فقط العميل يستطيع إلغاء الطلب');
    }

    if ([BookingStatus.COMPLETED, BookingStatus.REJECTED, BookingStatus.CANCELLED].includes(booking.status)) {
      throw new BadRequestException('لا يمكن تغيير حالة هذا الطلب');
    }

    booking.status = status;
    if (rejectionReason) booking.rejectionReason = rejectionReason;
    return this.bookingsRepo.save(booking);
  }

  async complete(id: string, craftsmanUserId: string): Promise<BookingEntity> {
    const booking = await this.bookingsRepo.findOne({
      where: { id },
      relations: { craftsman: true },
    });
    if (!booking) throw new NotFoundException('الطلب غير موجود');
    if (booking.craftsman?.userId !== craftsmanUserId) {
      throw new ForbiddenException('ليس لديك صلاحية');
    }
    if (booking.status !== BookingStatus.ACCEPTED) {
      throw new BadRequestException('يجب أن يكون الطلب مقبولاً أولاً');
    }
    booking.status = BookingStatus.COMPLETED;
    return this.bookingsRepo.save(booking);
  }

  async findAll(status?: BookingStatus): Promise<BookingEntity[]> {
    const where = status ? { status } : {};
    return this.bookingsRepo.find({
      where,
      relations: { craftsman: { user: true }, client: true },
      order: { createdAt: 'DESC' },
    });
  }
}
