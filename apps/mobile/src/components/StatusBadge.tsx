import { Text, View } from 'react-native';
import { BookingStatus } from '../types';

const LABELS: Record<BookingStatus, string> = {
  [BookingStatus.PENDING]: 'قيد الانتظار',
  [BookingStatus.ACCEPTED]: 'مقبول',
  [BookingStatus.REJECTED]: 'مرفوض',
  [BookingStatus.COMPLETED]: 'مكتمل',
  [BookingStatus.CANCELLED]: 'ملغى',
};

const STYLES: Record<BookingStatus, { bg: string; text: string; dot: string }> = {
  [BookingStatus.PENDING]: { bg: 'bg-amber-100', text: 'text-amber-700', dot: 'bg-amber-500' },
  [BookingStatus.ACCEPTED]: { bg: 'bg-blue-100', text: 'text-blue-700', dot: 'bg-blue-500' },
  [BookingStatus.REJECTED]: { bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500' },
  [BookingStatus.COMPLETED]: { bg: 'bg-green-100', text: 'text-green-700', dot: 'bg-green-500' },
  [BookingStatus.CANCELLED]: { bg: 'bg-ink-100', text: 'text-ink-500', dot: 'bg-ink-400' },
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  const s = STYLES[status];

  return (
    <View className={`flex-row items-center gap-1.5 rounded-full px-3 py-1 ${s.bg}`}>
      <View className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      <Text className={`text-xs font-bold ${s.text}`}>{LABELS[status]}</Text>
    </View>
  );
}
