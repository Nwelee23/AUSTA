import { useEffect, useRef } from 'react';
import { useNetInfo } from '@react-native-community/netinfo';
import { useQueryClient } from '@tanstack/react-query';
import { useBookingQueueStore } from '../store/booking-queue-store';
import { createBooking } from '../api/bookings';

// لا واجهة لهذا المكوّن — يُركَّب مرة واحدة بالـ layout الجذري ليُرسل
// طلبات الحجوزات المعلّقة تلقائياً عند رجوع الاتصال بالإنترنت.
export function BookingQueueSync() {
  const { isConnected } = useNetInfo();
  const queryClient = useQueryClient();
  const queue = useBookingQueueStore((state) => state.queue);
  const remove = useBookingQueueStore((state) => state.remove);
  const syncing = useRef(false);

  useEffect(() => {
    if (!isConnected || queue.length === 0 || syncing.current) return;

    syncing.current = true;
    (async () => {
      for (const item of queue) {
        const { localId, queuedAt, ...input } = item;
        try {
          await createBooking(input);
          remove(localId);
          queryClient.invalidateQueries({ queryKey: ['my-bookings'] });
        } catch (err: any) {
          if (err?.response) {
            // خطأ تحقق دائم من الخادم — إعادة المحاولة لن تنجح
            remove(localId);
          } else {
            // خطأ شبكة — أوقف ودع الباقي بالطابور للمحاولة القادمة
            break;
          }
        }
      }
      syncing.current = false;
    })();
  }, [isConnected, queue, remove, queryClient]);

  return null;
}
