import { ActivityIndicator, FlatList, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { StatusBadge } from '../../src/components/StatusBadge';
import { BottomNav } from '../../src/components/BottomNav';
import { CRAFTSMAN_NAV_ITEMS } from '../../src/constants/nav';
import { getMyBookings } from '../../src/api/bookings';
import { getMyCraftsmanProfile } from '../../src/api/craftsmen';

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

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-white">
      <Text className="px-5 py-3 text-lg font-bold text-ink-900">لوحتي</Text>

      {noProfile ? (
        <Pressable
          onPress={() => router.push('/craftsman-profile')}
          className="mx-5 mb-3 rounded-2xl bg-primary-50 p-4"
        >
          <Text className="text-right font-bold text-primary-700">أنشئ ملفك المهني للبدء بالعمل ←</Text>
        </Pressable>
      ) : profile && !profile.isApproved ? (
        <View className="mx-5 mb-3 rounded-2xl bg-amber-50 p-4">
          <Text className="text-right font-bold text-amber-700">ملفك قيد المراجعة من الإدارة</Text>
        </View>
      ) : null}

      {isLoading ? (
        <ActivityIndicator className="mt-6" color="#f97316" />
      ) : (
        <FlatList
          data={bookings ?? []}
          keyExtractor={(item) => item.id}
          contentContainerClassName="gap-3 px-5 pb-6"
          refreshing={isFetching}
          onRefresh={refetch}
          ListEmptyComponent={
            <Text className="mt-10 text-center text-ink-400">لا توجد طلبات حتى الآن</Text>
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push({ pathname: '/booking/[id]', params: { id: item.id } })}
              className="gap-2 rounded-2xl border border-ink-100 p-4"
            >
              <View className="flex-row-reverse items-center justify-between">
                <Text className="text-base font-bold text-ink-900">{item.client.name}</Text>
                <StatusBadge status={item.status} />
              </View>
              <Text className="text-right text-sm text-ink-500">{item.district}</Text>
              <Text className="text-right text-ink-700" numberOfLines={2}>
                {item.description}
              </Text>
              <Text className="text-right text-xs text-ink-400">
                {new Date(item.createdAt).toLocaleDateString('ar-IQ')}
              </Text>
            </Pressable>
          )}
        />
      )}

      <BottomNav items={CRAFTSMAN_NAV_ITEMS} active="dashboard" />
    </SafeAreaView>
  );
}
