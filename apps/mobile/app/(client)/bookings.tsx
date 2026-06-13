import { ActivityIndicator, FlatList, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { StatusBadge } from '../../src/components/StatusBadge';
import { BottomNav } from '../../src/components/BottomNav';
import { CLIENT_NAV_ITEMS } from '../../src/constants/nav';
import { getMyBookings } from '../../src/api/bookings';

export default function ClientBookingsScreen() {
  const router = useRouter();

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ['my-bookings'],
    queryFn: getMyBookings,
  });

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-white">
      <Text className="px-5 py-3 text-lg font-bold text-ink-900">طلباتي</Text>

      {isLoading ? (
        <ActivityIndicator className="mt-6" color="#f97316" />
      ) : (
        <FlatList
          data={data ?? []}
          keyExtractor={(item) => item.id}
          contentContainerClassName="gap-3 px-5 pb-6"
          refreshing={isFetching}
          onRefresh={refetch}
          ListEmptyComponent={
            <Text className="mt-10 text-center text-ink-400">لا توجد طلبات حتى الآن</Text>
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push({ pathname: '/bookings/[id]', params: { id: item.id } })}
              className="gap-2 rounded-2xl border border-ink-100 p-4"
            >
              <View className="flex-row-reverse items-center justify-between">
                <Text className="text-base font-bold text-ink-900">{item.craftsman.user?.name}</Text>
                <StatusBadge status={item.status} />
              </View>
              <Text className="text-right text-sm text-ink-500">
                {item.craftsman.category.nameAr} • {item.district}
              </Text>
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

      <BottomNav items={CLIENT_NAV_ITEMS} active="bookings" />
    </SafeAreaView>
  );
}
