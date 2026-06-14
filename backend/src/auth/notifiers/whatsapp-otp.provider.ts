import { Logger } from '@nestjs/common';

const logger = new Logger('WhatsAppOtpProvider');

/**
 * يرسل رمز التحقق عبر WhatsApp Cloud API (Meta).
 * يُعيد false فوراً بدون أي طلب شبكة إن لم تُضبط متغيرات البيئة المطلوبة،
 * أو عند فشل الإرسال — لا يُفشل تسجيل الدخول لأن الرمز يبقى صالحاً عبر otpStore.
 */
export async function sendOtpViaWhatsApp(phone: string, code: string): Promise<boolean> {
  const token = process.env.WHATSAPP_API_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

  if (!token || !phoneNumberId) return false;

  // تحويل الرقم العراقي المحلي (07XXXXXXXXX) إلى صيغة دولية (964XXXXXXXXX)
  const internationalPhone = `964${phone.replace(/^0/, '')}`;

  try {
    const response = await fetch(`https://graph.facebook.com/v20.0/${phoneNumberId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: internationalPhone,
        type: 'text',
        text: { body: `رمز التحقق الخاص بك في أُسطى: ${code}` },
      }),
    });

    if (!response.ok) {
      logger.warn(`WhatsApp OTP send failed for ${phone}: ${response.status} ${await response.text()}`);
      return false;
    }

    return true;
  } catch (err) {
    logger.warn(`WhatsApp OTP send error for ${phone}: ${err}`);
    return false;
  }
}
