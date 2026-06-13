import { Injectable, Logger } from '@nestjs/common';

/**
 * خدمة OTP — وهمية في التطوير (رمز ثابت 1234)
 * في الإنتاج: استبدل بـ Twilio / مزوّد SMS عراقي
 */
@Injectable()
export class OtpService {
  private readonly logger = new Logger(OtpService.name);
  // تخزين مؤقت في الذاكرة — في الإنتاج استخدم Redis
  private otpStore = new Map<string, { code: string; expiresAt: Date }>();

  generate(phone: string): string {
    // في التطوير: رمز ثابت 1234
    const code =
      process.env.NODE_ENV === 'production'
        ? Math.floor(1000 + Math.random() * 9000).toString()
        : '1234';

    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 دقائق
    this.otpStore.set(phone, { code, expiresAt });

    this.logger.log(`OTP for ${phone}: ${code} (expires: ${expiresAt.toISOString()})`);

    // TODO في الإنتاج: أرسل SMS حقيقي
    // await this.smsProvider.send(phone, `رمز التحقق الخاص بك: ${code}`);

    return code;
  }

  verify(phone: string, code: string): boolean {
    const stored = this.otpStore.get(phone);
    if (!stored) return false;
    if (new Date() > stored.expiresAt) {
      this.otpStore.delete(phone);
      return false;
    }
    if (stored.code !== code) return false;

    this.otpStore.delete(phone);
    return true;
  }
}
