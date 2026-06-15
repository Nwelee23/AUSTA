import { FlatList, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { StatusBadge } from '../../src/components/StatusBadge';
import { BottomNav } from '../../src/components/BottomNav';
import { GradientHeader } from '../../src/components/GradientHeader';
import { Card } from '../../src/components/Card';
import { Avatar } from '../../src/components/Avatar';
import { EmptyState } from '../../src/components/EmptyState';
import { SkeletonList } from '../../src/components/Skeleton';
import { FadeInUp } from '../../src/components/motion';
import { CLIENT_NAV_ITEMS } from '../../src/constants/nav';
import { getMyBookings } from '../../src/api/bookings';

export default function ClientBookingsScreen() {
  const router = useRouter();

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ['my-bookings'],
    queryFn: getMyBookings,
  });

  return (
    <View className="flex-1 bg-ink-50">
      <GradientHeader title="طلباتي" subtitle="تابع حالة خدماتك" />

      {isLoading ? (
        <SkeletonList />
      ) : (
        <FlatList
          data={data ?? []}
          keyExtractor={(item) => item.id}
          contentContainerClassName="gap-3 px-4 pb-28 pt-5"
          refreshing={isFetching}
          onRefresh={refetch}
          ListEmptyComponent={
            <EmptyState icon="🧾" title="لا توجد طلبات حتى الآن" subtitle="ابحث عن حِرفي واطلب خدمتك الأولى" />
          }
          renderItem={({ item, index }) => (
            <FadeInUp delay={Math.min(index, 6) * 60}>
            <Card onPress={() => router.push({ pathname: '/bookings/[id]', params: { id: item.id } })} className="gap-2.5">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-2">
                  <StatusBadge status={item.status} />
                  {item.isUrgent ? (
                    <View className="rounded-full bg-red-100 px-2 py-0.5">
                      <Text className="text-xs font-bold text-red-600">🚨 عاجل</Text>
                    </View>
                  ) : null}
                </View>
                <View className="flex-row items-center gap-2">
                  <View className="items-end">
                    <Text className="text-base font-bold text-ink-900">{item.craftsman.user?.name}</Text>
                    <Text className="text-xs text-ink-500">
                      {item.craftsman.category.nameAr === 'أخرى' && item.craftsman.customSpecialty
                        ? item.craftsman.customSpecialty
                        : item.craftsman.category.nameAr}{' '}
                      • {item.district}
                    </Text>
                  </View>
                  <Avatar icon={item.craftsman.category.icon ?? '🛠️'} size={44} />
                </View>
              </View>
              <Text className="text-right text-ink-600" numberOfLines={2}>
                {item.description}
              </Text>
              <Text className="text-left text-xs text-ink-400">
                {new Date(item.createdAt).toLocaleDateString('ar-IQ')}
              </Text>
            </Card>
            </FadeInUp>
          )}
        />
      )}

      <BottomNav items={CLIENT_NAV_ITEMS} active="bookings" />
    </View>
  );
}
