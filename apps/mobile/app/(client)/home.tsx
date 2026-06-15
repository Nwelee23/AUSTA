import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Button } from '../../src/components/Button';
import { BottomNav } from '../../src/components/BottomNav';
import { Card } from '../../src/components/Card';
import { GradientHeader } from '../../src/components/GradientHeader';
import { FadeInUp } from '../../src/components/motion';
import { CLIENT_NAV_ITEMS } from '../../src/constants/nav';
import { getCategories } from '../../src/api/categories';
import { useAuthStore } from '../../src/store/auth-store';
import { cardShadow } from '../../src/lib/shadow';

export default function HomeScreen() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const [query, setQuery] = useState('');

  const { data: categories, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  });

  const goSearch = (params: Record<string, string>) => {
    router.push({ pathname: '/search', params });
  };

  const handleSearch = () => goSearch(query.trim() ? { search: query.trim() } : {});

  return (
    <View className="flex-1 bg-ink-50">
      <GradientHeader title={`أهلاً، ${user?.name ?? 'بك'} 👋`} subtitle="شِنو تحتاج اليوم؟">
        <View className="mt-4 gap-2.5">
          <View className="flex-row items-center gap-2 rounded-2xl border border-white/25 bg-white/15 px-4">
            <Text className="text-base">🔍</Text>
            <TextInput
              textAlign="right"
              placeholder="ابحث عن خدمة، حِرفي، أو منطقة..."
              placeholderTextColor="rgba(255,255,255,0.65)"
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={handleSearch}
              returnKeyType="search"
              className="flex-1 py-3 text-base text-white"
            />
          </View>
          <Button title="بحث" variant="light" onPress={handleSearch} />
        </View>
      </GradientHeader>

      <ScrollView className="flex-1 px-4" contentContainerClassName="pb-28 pt-5">
        <FadeInUp className="mb-4 flex-row gap-3">
          <Pressable className="flex-1" onPress={() => router.push('/price-guide')}>
            <View style={cardShadow} className="items-center gap-1.5 rounded-3xl bg-surface px-3 py-4">
              <Text className="text-2xl">💰</Text>
              <Text className="text-center text-xs font-bold text-ink-900">دليل الأسعار</Text>
              <Text className="text-center text-[11px] text-primary-600">الأسعار المتوقعة ←</Text>
            </View>
          </Pressable>
          <Pressable className="flex-1" onPress={() => goSearch({})}>
            <View style={cardShadow} className="items-center gap-1.5 rounded-3xl bg-surface px-3 py-4">
              <Text className="text-2xl">🧰</Text>
              <Text className="text-center text-xs font-bold text-ink-900">تصفّح الحِرفيين</Text>
              <Text className="text-center text-[11px] text-primary-600">كل الاختصاصات ←</Text>
            </View>
          </Pressable>
        </FadeInUp>

        <Text className="mb-3 text-right text-lg font-bold text-ink-900">الخدمات</Text>

        {isLoading ? (
          <ActivityIndicator className="mt-6" color="#dc2626" />
        ) : (
          <View className="flex-row flex-wrap justify-between gap-y-3">
            {categories?.map((category, index) => (
              <FadeInUp key={category.id} delay={Math.min(index, 8) * 40} className="w-[48%]">
                <Pressable onPress={() => goSearch({ categoryId: category.id })}>
                  <View style={cardShadow} className="flex-row-reverse items-center gap-3 rounded-3xl bg-surface p-3">
                    <View className="h-12 w-12 items-center justify-center rounded-2xl bg-primary-50">
                      <Text className="text-2xl">{category.icon}</Text>
                    </View>
                    <View className="flex-1 items-end">
                      <Text className="text-sm font-bold text-ink-900" numberOfLines={1}>
                        {category.nameAr}
                      </Text>
                      {category.priceGuide ? (
                        <Text className="text-[11px] text-ink-400" numberOfLines={1}>
                          {category.priceGuide}
                        </Text>
                      ) : null}
                    </View>
                  </View>
                </Pressable>
              </FadeInUp>
            ))}
          </View>
        )}
      </ScrollView>

      <BottomNav items={CLIENT_NAV_ITEMS} active="home" />
    </View>
  );
}
