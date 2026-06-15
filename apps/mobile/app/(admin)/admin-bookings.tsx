import { useState } from 'react';
import { FlatList, Pressable, ScrollView, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { GradientHeader } from '../../src/components/GradientHeader';
import { Card } from '../../src/components/Card';
import { StatusBadge } from '../../src/components/StatusBadge';
import { BottomNav } from '../../src/components/BottomNav';
import { EmptyState } from '../../src/components/EmptyState';
import { CardSkeleton } from '../../src/components/Skeleton';
import { FadeInUp } from '../../src/components/motion';
import { ADMIN_NAV_ITEMS } from '../../src/constants/nav';
import { getAllBookings } from '../../src/api/bookings';
import { BookingStatus } from '../../src/types';

const FILTERS: { label: string; value?: BookingStatus }[] = [
  { label: 'الكل', value: undefined },
  { label: 'قيد الانتظار', value: BookingStatus.PENDING },
  { label: 'مقبول', value: BookingStatus.ACCEPTED },
  { label: 'مرفوض', value: BookingStatus.REJECTED },
  { label: 'مكتمل', value: BookingStatus.COMPLETED },
  { label: 'ملغى', value: BookingStatus.CANCELLED },
];

export default function AdminBookingsScreen() {
  const [status, setStatus] = useState<BookingStatus | undefined>(undefined);

  const {
    data: bookings,
    isLoading,
    isFetching,
    refetch,
  } = useQuery({ queryKey: ['admin-bookings', status], queryFn: () => getAllBookings(status) });

  return (
    <View className="flex-1 bg-ink-50">
      <GradientHeader title="إدارة الطلبات" subtitle="عرض كل الطلبات بكل الحالات" />

      <FlatList
        data={bookings ?? []}
        keyExtractor={(item) => item.id}
        contentContainerClassName="gap-3 px-4 pb-28 pt-5"
        refreshing={isFetching}
        onRefresh={refetch}
        ListHeaderComponent={
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3 flex-row-reverse">
            {FILTERS.map((filter) => {
              const selected = filter.value === status;
              return (
                <Pressable
                  key={filter.label}
                  onPress={() => setStatus(filter.value)}
                  className={`ml-2 rounded-full border px-4 py-2 ${
                    selected ? 'border-primary-600 bg-primary-50' : 'border-ink-200 bg-surface'
                  }`}
                >
                  <Text className={selected ? 'font-bold text-primary-700' : 'text-ink-600'}>{filter.label}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        }
        ListEmptyComponent={
          isLoading ? (
            <View className="gap-3">
              <CardSkeleton />
              <CardSkeleton />
            </View>
          ) : (
            <EmptyState icon="🧾" title="لا توجد طلبات" />
          )
        }
        renderItem={({ item, index }) => (
          <FadeInUp delay={Math.min(index, 6) * 60}>
            <Card className="gap-2.5">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-2">
                  <StatusBadge status={item.status} />
                  {item.isUrgent ? (
                    <View className="rounded-full bg-red-100 px-2 py-0.5">
                      <Text className="text-xs font-bold text-red-600">🚨 عاجل</Text>
                    </View>
                  ) : null}
                </View>
                <Text className="text-left text-xs text-ink-400">
                  {new Date(item.createdAt).toLocaleDateString('ar-IQ')}
                </Text>
              </View>

              <View className="items-end">
                <Text className="text-sm font-bold text-ink-900">
                  {item.client?.name} ⇄ {item.craftsman?.user?.name}
                </Text>
                <Text className="text-xs text-ink-500">{item.district}</Text>
              </View>

              <Text className="text-right text-ink-600" numberOfLines={2}>
                {item.description}
              </Text>

              {item.rejectionReason ? (
                <Text className="text-right text-xs font-semibold text-red-600">
                  سبب الرفض: {item.rejectionReason}
                </Text>
              ) : null}
            </Card>
          </FadeInUp>
        )}
      />

      <BottomNav items={ADMIN_NAV_ITEMS} active="admin-bookings" />
    </View>
  );
}
