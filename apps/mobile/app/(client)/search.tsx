import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, Text, View } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { TextField } from '../../src/components/TextField';
import { RatingStars } from '../../src/components/RatingStars';
import { getCraftsmen } from '../../src/api/craftsmen';

export default function SearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ categoryId?: string; district?: string }>();
  const [district, setDistrict] = useState(params.district ?? '');
  const [search, setSearch] = useState('');

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['craftsmen', params.categoryId, district, search],
    queryFn: () =>
      getCraftsmen({
        categoryId: params.categoryId,
        district: district || undefined,
        search: search || undefined,
      }),
  });

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-white">
      <View className="flex-row items-center gap-3 px-5 py-3">
        <Pressable onPress={() => router.back()}>
          <Text className="text-2xl text-ink-700">→</Text>
        </Pressable>
        <Text className="text-lg font-bold text-ink-900">نتائج البحث</Text>
      </View>

      <View className="gap-2 px-5 pb-2">
        <TextField placeholder="ابحث بالاسم..." value={search} onChangeText={setSearch} />
        <TextField placeholder="المنطقة" value={district} onChangeText={setDistrict} />
      </View>

      {isLoading ? (
        <ActivityIndicator className="mt-6" color="#f97316" />
      ) : (
        <FlatList
          data={data?.data ?? []}
          keyExtractor={(item) => item.id}
          contentContainerClassName="gap-3 px-5 pb-6"
          refreshing={isFetching}
          ListEmptyComponent={
            <Text className="mt-10 text-center text-ink-400">لا يوجد حِرفيون مطابقون</Text>
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push({ pathname: '/craftsman/[id]', params: { id: item.id } })}
              className="flex-row items-center gap-3 rounded-2xl border border-ink-100 p-4"
            >
              <View className="h-12 w-12 items-center justify-center rounded-full bg-primary-50">
                <Text className="text-2xl">{item.category.icon}</Text>
              </View>
              <View className="flex-1 items-end">
                <Text className="text-base font-bold text-ink-900">{item.user?.name}</Text>
                <Text className="text-sm text-ink-500">
                  {item.category.nameAr} • {item.district}
                </Text>
                <View className="mt-1">
                  <RatingStars rating={Number(item.ratingAvg)} count={item.ratingCount} />
                </View>
              </View>
            </Pressable>
          )}
        />
      )}
    </SafeAreaView>
  );
}
