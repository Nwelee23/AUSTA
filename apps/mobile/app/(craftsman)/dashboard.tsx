import { FlatList, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { StatusBadge } from '../../src/components/StatusBadge';
import { BottomNav } from '../../src/components/BottomNav';
import { GradientHeader } from '../../src/components/GradientHeader';
import { Card } from '../../src/components/Card';
import { Avatar } from '../../src/components/Avatar';
import { EmptyState } from '../../src/components/EmptyState';
import { CardSkeleton } from '../../src/components/Skeleton';
import { FadeInUp } from '../../src/components/motion';
import { CRAFTSMAN_NAV_ITEMS } from '../../src/constants/nav';
import { getMyBookings } from '../../src/api/bookings';
import { getMyCraftsmanProfile } from '../../src/api/craftsmen';
import { BookingStatus } from '../../src/types';

export default function CraftsmanDashboardScreen() {
  const router = useRouter();

  const { data: profile, isError: noProfile } = useQuery({
    queryKey: ['my-craftsman-profile'],
    queryFn: getMyCraftsmanProfile,
    retry: false,
  });

  const { data: bookings, isLoading, isFetching, refetch } = useQuery({
    queryKey: ['my-bookings'],
    queryFn: getMyBookings,
  });

  const pendingCount = (bookings ?? []).filter((b) => b.status === BookingStatus.PENDING).length;

  const sortedBookings = [...(bookings ?? [])].sort(
    (a, b) =>
      Number(b.isUrgent && b.status === BookingStatus.PENDING) -
      Number(a.isUrgent && a.status === BookingStatus.PENDING),
  );

  return (
    <View className="flex-1 bg-ink-50">
      <GradientHeader
        title="لوحتي"
        subtitle={pendingCount > 0 ? `لديك ${pendingCount} طلب جديد بانتظار الرد` : 'تابع طلبات عملائك'}
      />

      <FlatList
        data={sortedBookings}
        keyExtractor={(item) => item.id}
        contentContainerClassName="gap-3 px-4 pb-28 pt-5"
        refreshing={isFetching}
        onRefresh={refetch}
        ListHeaderComponent={
          noProfile ? (
            <Card onPress={() => router.push('/craftsman-profile')} className="mb-1 border border-primary-100 bg-primary-50">
              <Text className="text-right font-bold text-primary-700">✨ أنشئ ملفك المهني للبدء بالعمل ←</Text>
            </Card>
          ) : profile && !profile.isApproved ? (
            <Card className="mb-1 border border-amber-100 bg-amber-50">
              <Text className="text-right font-bold text-amber-700">⏳ ملفك قيد المراجعة من الإدارة</Text>
            </Card>
          ) : null
        }
        ListEmptyComponent={
          isLoading ? (
            <View className="gap-3 pt-1">
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
            </View>
          ) : (
            <EmptyState icon="📋" title="لا توجد طلبات حتى الآن" subtitle="ستظهر طلبات العملاء هنا فور وصولها" />
          )
        }
        renderItem={({ item, index }) => (
          <FadeInUp delay={Math.min(index, 6) * 60}>
          <Card onPress={() => router.push({ pathname: '/job/[id]', params: { id: item.id } })} className="gap-2.5">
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
                  <Text className="text-base font-bold text-ink-900">{item.client.name}</Text>
                  <Text className="text-xs text-ink-500">{item.district}</Text>
                </View>
                <Avatar label={item.client.name?.charAt(0) ?? '؟'} size={44} />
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

      <BottomNav items={CRAFTSMAN_NAV_ITEMS} active="dashboard" />
    </View>
  );
}
