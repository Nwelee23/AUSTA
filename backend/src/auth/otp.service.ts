import { Injectable, Logger } from '@nestjs/common';
import { sendOtpViaWhatsApp } from './notifiers/whatsapp-otp.provider';

/**
 * خدمة OTP — وهمية في التطوير (رمز ثابت 1234)
 * في الإنتاج: يُرسل عبر واتساب إن تم ضبط WHATSAPP_API_TOKEN/WHATSAPP_PHONE_NUMBER_ID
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

    return code;
  }

  /**
   * يحاول إرسال رمز التحقق عبر واتساب بالإنتاج. لا يُستخدم نتيجتها لإيقاف
   * تسجيل الدخول — الرمز صالح بالفعل عبر otpStore بغض النظر عن نتيجة الإرسال.
   */
  async notify(phone: string, code: string): Promise<void> {
    if (process.env.NODE_ENV !== 'production') return;

    const sent = await sendOtpViaWhatsApp(phone, code);
    if (!sent) {
      this.logger.warn(`Falling back to log-only OTP delivery for ${phone}`);
    }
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
