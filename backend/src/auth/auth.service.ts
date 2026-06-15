import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity, UserRole } from '../users/entities/user.entity';
import { OtpService } from './otp.service';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(UserEntity)
    private usersRepo: Repository<UserEntity>,
    private jwtService: JwtService,
    private otpService: OtpService,
  ) {}

  async sendOtp(dto: SendOtpDto): Promise<{ message: string }> {
    const phone = dto.phone.trim();
    const code = this.otpService.generate(phone);
    void this.otpService.notify(phone, code);
    return { message: 'تم إرسال رمز التحقق' };
  }

  /**
   * تسجيل دخول مبسّط بدون OTP — للتجربة والاستخدام السريع.
   * مستخدم موجود: يُعيد التوكن فوراً. مستخدم جديد: يحتاج اسماً ودوراً لإنشائه.
   */
  async login(dto: LoginDto): Promise<{
    accessToken: string;
    user: Partial<UserEntity>;
    isNewUser: boolean;
  }> {
    const email = dto.email.trim().toLowerCase();
    let user = await this.usersRepo.findOne({ where: { email } });
    let isNewUser = false;

    if (!user) {
      if (!dto.name || !dto.role) {
        throw new BadRequestException('الاسم والدور مطلوبان للمستخدم الجديد');
      }
      if (!Object.values(UserRole).includes(dto.role)) {
        throw new BadRequestException('الدور غير صحيح');
      }
      user = this.usersRepo.create({
        email,
        name: dto.name.trim(),
        role: dto.role,
        isVerified: true,
      });
      await this.usersRepo.save(user);
      isNewUser = true;
    }

    const payload = { sub: user.id, email: user.email, role: user.role };
    const accessToken = this.jwtService.sign(payload);

    const { ...safeUser } = user;
    return { accessToken, user: safeUser, isNewUser };
  }

  async verifyOtp(dto: VerifyOtpDto): Promise<{
    accessToken: string;
    user: Partial<UserEntity>;
    isNewUser: boolean;
  }> {
    const phone = dto.phone.trim();
    const valid = this.otpService.verify(phone, dto.code);
    if (!valid) throw new UnauthorizedException('رمز التحقق غير صحيح أو منتهي الصلاحية');

    let user = await this.usersRepo.findOne({ where: { phone } });
    let isNewUser = false;

    if (!user) {
      // مستخدم جديد — نحتاج اسمه ودوره
      if (!dto.name || !dto.role) {
        throw new BadRequestException('الاسم والدور مطلوبان للمستخدم الجديد');
      }
      if (!Object.values(UserRole).includes(dto.role)) {
        throw new BadRequestException('الدور غير صحيح');
      }
      user = this.usersRepo.create({
        phone,
        name: dto.name,
        role: dto.role,
        isVerified: true,
      });
      await this.usersRepo.save(user);
      isNewUser = true;
    } else {
      user.isVerified = true;
      await this.usersRepo.save(user);
    }

    const payload = { sub: user.id, phone: user.phone, role: user.role };
    const accessToken = this.jwtService.sign(payload);

    const { ...safeUser } = user;
    return { accessToken, user: safeUser, isNewUser };
  }

  async getProfile(userId: string): Promise<UserEntity> {
    const user = await this.usersRepo.findOne({
      where: { id: userId },
      relations: { craftsman: { category: true } },
    });
    if (!user) throw new UnauthorizedException('المستخدم غير موجود');
    return user;
  }

  async setPushToken(userId: string, token: string): Promise<{ message: string }> {
    await this.usersRepo.update(userId, { pushToken: token });
    return { message: 'تم حفظ رمز الإشعارات' };
  }
}
