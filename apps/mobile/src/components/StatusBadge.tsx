import { Text, View } from 'react-native';
import { BookingStatus } from '../types';

const LABELS: Record<BookingStatus, string> = {
  [BookingStatus.PENDING]: 'قيد الانتظار',
  [BookingStatus.ACCEPTED]: 'مقبول',
  [BookingStatus.REJECTED]: 'مرفوض',
  [BookingStatus.COMPLETED]: 'مكتمل',
  [BookingStatus.CANCELLED]: 'ملغى',
};

const STYLES: Record<BookingStatus, string> = {
  [BookingStatus.PENDING]: 'bg-amber-100 text-amber-700',
  [BookingStatus.ACCEPTED]: 'bg-blue-100 text-blue-700',
  [BookingStatus.REJECTED]: 'bg-red-100 text-red-700',
  [BookingStatus.COMPLETED]: 'bg-green-100 text-green-700',
  [BookingStatus.CANCELLED]: 'bg-ink-100 text-ink-500',
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  const [bg, text] = STYLES[status].split(' ');

  return (
    <View className={`rounded-full px-3 py-1 ${bg}`}>
      <Text className={`text-xs font-bold ${text}`}>{LABELS[status]}</Text>
    </View>
  );
}
