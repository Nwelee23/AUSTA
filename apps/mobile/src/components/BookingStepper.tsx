import { Fragment } from 'react';
import { Text, View } from 'react-native';
import { BookingStatus } from '../types';

const FLOW = [
  { key: BookingStatus.PENDING, label: 'الطلب', icon: '📝' },
  { key: BookingStatus.ACCEPTED, label: 'مقبول', icon: '🤝' },
  { key: BookingStatus.COMPLETED, label: 'مكتمل', icon: '🏁' },
];

/** خط زمني مرئي لحالة الطلب: الطلب ← مقبول ← مكتمل */
export function BookingStepper({ status }: { status: BookingStatus }) {
  if (status === BookingStatus.REJECTED || status === BookingStatus.CANCELLED) {
    const label = status === BookingStatus.REJECTED ? 'تم رفض الطلب' : 'تم إلغاء الطلب';
    return (
      <View className="flex-row items-center justify-center gap-2 rounded-2xl bg-ink-100 py-3">
        <Text className="text-base">⛔</Text>
        <Text className="font-bold text-ink-500">{label}</Text>
      </View>
    );
  }

  const activeIndex = FLOW.findIndex((s) => s.key === status);

  return (
    <View className="flex-row-reverse items-center justify-between px-1">
      {FLOW.map((step, i) => {
        const done = i <= activeIndex;
        return (
          <Fragment key={step.key}>
            <View className="items-center gap-1">
              <View
                className={`h-10 w-10 items-center justify-center rounded-full ${done ? 'bg-primary-600' : 'bg-ink-100'}`}
              >
                <Text className="text-base">{step.icon}</Text>
              </View>
              <Text className={`text-xs ${done ? 'font-bold text-primary-700' : 'text-ink-400'}`}>{step.label}</Text>
            </View>
            {i < FLOW.length - 1 ? (
              <View className={`mx-1 h-1 flex-1 rounded-full ${i < activeIndex ? 'bg-primary-600' : 'bg-ink-100'}`} />
            ) : null}
          </Fragment>
        );
      })}
    </View>
  );
}
