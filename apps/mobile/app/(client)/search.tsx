import { useState } from 'react';
import { FlatList, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { RatingStars } from '../../src/components/RatingStars';
import { GradientHeader } from '../../src/components/GradientHeader';
import { Card } from '../../src/components/Card';
import { Avatar } from '../../src/components/Avatar';
import { EmptyState } from '../../src/components/EmptyState';
import { SkeletonList } from '../../src/components/Skeleton';
import { CraftsmanBadges } from '../../src/components/CraftsmanBadges';
import { FadeInUp } from '../../src/components/motion';
import { getCraftsmen } from '../../src/api/craftsmen';
import { getCategories } from '../../src/api/categories';

export default function SearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ categoryId?: string; district?: string; search?: string }>();
  const [district, setDistrict] = useState(params.district ?? '');
  const [search, setSearch] = useState(params.search ?? '');
  const [categoryId, setCategoryId] = useState(params.categoryId ?? '');

  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: getCategories });

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['craftsmen', categoryId, district, search],
    queryFn: () =>
      getCraftsmen({
        categoryId: categoryId || undefined,
        district: district || undefined,
        search: search || undefined,
      }),
  });

  const glassInput = 'flex-1 py-2.5 text-base text-white';
  const glassWrap = 'flex-row items-center gap-2 rounded-2xl border border-white/25 bg-white/15 px-4';

  return (
    <View className="flex-1 bg-ink-50">
      <GradientHeader title="نتائج البحث" showBack>
        <View className="mt-4 gap-2.5">
          <View className={glassWrap}>
            <Text className="text-base">🔍</Text>
            <TextInput
              textAlign="right"
              placeholder="ابحث بالاسم أو المهنة..."
              placeholderTextColor="rgba(255,255,255,0.65)"
              value={search}
              onChangeText={setSearch}
              className={glassInput}
            />
          </View>
          <View className={glassWrap}>
            <Text className="text-base">📍</Text>
            <TextInput
              textAlign="right"
              placeholder="المنطقة"
              placeholderTextColor="rgba(255,255,255,0.65)"
              value={district}
              onChangeText={setDistrict}
              className={glassInput}
            />
          </View>
        </View>
      </GradientHeader>

      {categories && categories.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="flex-row-reverse border-b border-ink-100 bg-surface"
          contentContainerClassName="flex-row-reverse gap-2 px-4 py-3"
        >
          <Pressable
            onPress={() => setCategoryId('')}
            className={`flex-row items-center gap-1.5 rounded-full border px-4 py-2 ${
              categoryId === '' ? 'border-primary-600 bg-primary-50' : 'border-ink-200 bg-ink-50'
            }`}
          >
            <Text className={categoryId === '' ? 'font-bold text-primary-700' : 'text-ink-600'}>الكل</Text>
          </Pressable>
          {categories.map((category) => {
            const selected = categoryId === category.id;
            return (
              <Pressable
                key={category.id}
                onPress={() => setCategoryId(category.id)}
                className={`flex-row items-center gap-1.5 rounded-full border px-4 py-2 ${
                  selected ? 'border-primary-600 bg-primary-50' : 'border-ink-200 bg-ink-50'
                }`}
              >
                <Text>{category.icon}</Text>
                <Text className={selected ? 'font-bold text-primary-700' : 'text-ink-600'}>{category.nameAr}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      {isLoading ? (
        <SkeletonList />
      ) : (
        <FlatList
          data={data?.data ?? []}
          keyExtractor={(item) => item.id}
          contentContainerClassName="gap-3 px-4 pb-8 pt-5"
          refreshing={isFetching}
          ListEmptyComponent={
            <EmptyState icon="🔎" title="لا يوجد حِرفيون مطابقون" subtitle="جرّب تغيير المنطقة أو كلمة البحث" />
          }
          renderItem={({ item, index }) => (
            <FadeInUp delay={Math.min(index, 6) * 60}>
              <Card onPress={() => router.push({ pathname: '/craftsman/[id]', params: { id: item.id } })}>
                <View className="flex-row items-center gap-3">
                  <Avatar icon={item.category.icon ?? '🛠️'} size={52} />
                  <View className="flex-1 items-end">
                    <Text className="text-base font-bold text-ink-900">{item.user?.name}</Text>
                    <Text className="text-sm text-ink-500">
                      {item.category.nameAr === 'أخرى' && item.customSpecialty
                        ? item.customSpecialty
                        : item.category.nameAr}{' '}
                      • {item.district}
                    </Text>
                    <View className="mt-1">
                      <RatingStars rating={Number(item.ratingAvg)} count={item.ratingCount} />
                    </View>
                    <CraftsmanBadges craftsman={item} className="mt-1.5" />
                  </View>
                </View>
              </Card>
            </FadeInUp>
          )}
        />
      )}
    </View>
  );
}
