import {
  Controller, Get, Post, Patch, Param, Body,
  UseGuards, ParseUUIDPipe, Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { BookingStatus } from './entities/booking.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../users/entities/user.entity';
import { IsEnum, IsOptional, IsString } from 'class-validator';

class UpdateStatusDto {
  @IsEnum(BookingStatus)
  status: BookingStatus;
  @IsOptional()
  @IsString()
  rejectionReason?: string;
}

@ApiTags('الطلبات والحجوزات')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  @Roles(UserRole.CLIENT)
  @ApiOperation({ summary: 'إنشاء طلب خدمة جديد' })
  create(@CurrentUser('id') clientId: string, @Body() dto: CreateBookingDto) {
    return this.bookingsService.create(clientId, dto);
  }

  @Get('mine')
  @ApiOperation({ summary: 'طلباتي (عميل أو حِرفي)' })
  findMine(
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: UserRole,
  ) {
    return this.bookingsService.findMyBookings(userId, role);
  }

  @Get(':id')
  @ApiOperation({ summary: 'تفاصيل طلب' })
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: UserRole,
  ) {
    return this.bookingsService.findOne(id, userId, role);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'تحديث حالة الطلب (قبول/رفض/إلغاء)' })
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('id') userId: string,
    @Body() body: UpdateStatusDto,
  ) {
    return this.bookingsService.updateStatus(id, userId, body.status, body.rejectionReason);
  }

  @Patch(':id/complete')
  @Roles(UserRole.CRAFTSMAN)
  @ApiOperation({ summary: 'الحِرفي يُنهي الطلب' })
  complete(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.bookingsService.complete(id, userId);
  }

  // الأدمن
  @Get()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'كل الطلبات [أدمن]' })
  findAll(@Query('status') status?: BookingStatus) {
    return this.bookingsService.findAll(status);
  }
}
