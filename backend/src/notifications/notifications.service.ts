import { Injectable, Logger } from '@nestjs/common';

const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  async send(pushToken: string | null | undefined, title: string, body: string, data?: Record<string, unknown>) {
    if (!pushToken) return;

    try {
      await fetch(EXPO_PUSH_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ to: pushToken, title, body, data, sound: 'default' }),
      });
    } catch (error) {
      this.logger.warn(`فشل إرسال إشعار: ${(error as Error).message}`);
    }
  }
}
