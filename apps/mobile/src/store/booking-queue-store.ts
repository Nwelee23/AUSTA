import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { CreateBookingInput } from '../api/bookings';

export interface QueuedBooking extends CreateBookingInput {
  localId: string;
  queuedAt: string;
}

interface BookingQueueState {
  queue: QueuedBooking[];
  enqueue: (input: CreateBookingInput) => void;
  remove: (localId: string) => void;
}

export const useBookingQueueStore = create<BookingQueueState>()(
  persist(
    (set) => ({
      queue: [],
      enqueue: (input) =>
        set((state) => ({
          queue: [
            ...state.queue,
            {
              ...input,
              localId: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
              queuedAt: new Date().toISOString(),
            },
          ],
        })),
      remove: (localId) =>
        set((state) => ({ queue: state.queue.filter((item) => item.localId !== localId) })),
    }),
    {
      name: 'austa-booking-queue',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
