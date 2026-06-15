import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../users/entities/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from '../users/entities/user.entity';
import { CraftsmanEntity } from '../craftsmen/entities/craftsman.entity';
import { BookingEntity } from '../bookings/entities/booking.entity';

@ApiTags('لوحة الأدمن')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(
    @InjectRepository(UserEntity)
    private usersRepo: Repository<UserEntity>,
    @InjectRepository(CraftsmanEntity)
    private craftsmenRepo: Repository<CraftsmanEntity>,
    @InjectRepository(BookingEntity)
    private bookingsRepo: Repository<BookingEntity>,
  ) {}

  @Get('stats')
  @ApiOperation({ summary: 'إحصائيات عامة [أدمن]' })
  async getStats() {
    const [totalUsers, totalCraftsmen, pendingCraftsmen, totalBookings] = await Promise.all([
      this.usersRepo.count(),
      this.craftsmenRepo.count({ where: { isApproved: true } }),
      this.craftsmenRepo.count({ where: { isApproved: false } }),
      this.bookingsRepo.count(),
    ]);

    return {
      totalUsers,
      totalCraftsmen,
      pendingCraftsmen,
      totalBookings,
    };
  }

  @Get('pending-craftsmen')
  @ApiOperation({ summary: 'حِرفيون بانتظار التوثيق [أدمن]' })
  getPendingCraftsmen() {
    return this.craftsmenRepo.find({
      where: { isApproved: false },
      relations: { user: true, category: true },
      order: { createdAt: 'ASC' },
    });
  }

  @Get('craftsmen')
  @ApiOperation({ summary: 'كل الحِرفيين [أدمن]' })
  getAllCraftsmen() {
    return this.craftsmenRepo.find({
      relations: { user: true, category: true },
      order: { createdAt: 'DESC' },
    });
  }
}
