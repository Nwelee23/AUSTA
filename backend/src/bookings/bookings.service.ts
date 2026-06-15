import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BookingEntity, BookingStatus } from './entities/booking.entity';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UserRole } from '../users/entities/user.entity';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(BookingEntity)
    private bookingsRepo: Repository<BookingEntity>,
    private notificationsService: NotificationsService,
  ) {}

  async create(clientId: string, dto: CreateBookingDto): Promise<BookingEntity> {
    const booking = this.bookingsRepo.create({
      ...dto,
      clientId,
      preferredTime: dto.preferredTime ? new Date(dto.preferredTime) : undefined,
    });
    const saved = await this.bookingsRepo.save(booking);

    const full = await this.bookingsRepo.findOne({
      where: { id: saved.id },
      relations: { craftsman: { user: true } },
    });
    void this.notificationsService.send(
      full?.craftsman?.user?.pushToken,
      dto.isUrgent ? '🚨 طلب عاجل جديد' : '📬 طلب جديد',
      dto.description.slice(0, 100),
    );

    return saved;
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
      relations: { craftsman: { user: true } },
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
    const saved = await this.bookingsRepo.save(booking);

    if (status === BookingStatus.ACCEPTED) {
      void this.notificationsService.send(
        saved.client.pushToken,
        '✅ تم قبول طلبك',
        'وافق الحِرفي على تنفيذ طلبك',
      );
    } else if (status === BookingStatus.REJECTED) {
      void this.notificationsService.send(
        saved.client.pushToken,
        '❌ تم رفض طلبك',
        rejectionReason ? `سبب الرفض: ${rejectionReason}` : 'تم رفض طلبك من قِبل الحِرفي',
      );
    } else if (status === BookingStatus.CANCELLED) {
      void this.notificationsService.send(
        saved.craftsman?.user?.pushToken,
        '🚫 تم إلغاء الطلب',
        'قام العميل بإلغاء الطلب',
      );
    }

    return saved;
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
    const saved = await this.bookingsRepo.save(booking);

    void this.notificationsService.send(
      saved.client.pushToken,
      '🎉 تم إنهاء الخدمة',
      'قيّم تجربتك مع الحِرفي الآن',
    );

    return saved;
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
