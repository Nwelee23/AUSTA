import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Button } from '../../src/components/Button';
import { BottomNav } from '../../src/components/BottomNav';
import { GradientHeader } from '../../src/components/GradientHeader';
import { FadeInUp } from '../../src/components/motion';
import { CLIENT_NAV_ITEMS } from '../../src/constants/nav';
import { getCategories } from '../../src/api/categories';
import { useAuthStore } from '../../src/store/auth-store';
import { cardShadow } from '../../src/lib/shadow';

export default function HomeScreen() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const [district, setDistrict] = useState('');

  const { data: categories, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  });

  const goSearch = (params: Record<string, string>) => {
    router.push({ pathname: '/search', params });
  };

  return (
    <View className="flex-1 bg-ink-50">
      <GradientHeader title={`أهلاً، ${user?.name ?? 'بك'} 👋`} subtitle="شِنو تحتاج اليوم؟">
        <View className="mt-4 gap-2.5">
          <View className="flex-row items-center gap-2 rounded-2xl border border-white/25 bg-white/15 px-4">
            <Text className="text-base">📍</Text>
            <TextInput
              textAlign="right"
              placeholder="المنطقة (مثال: الكوفة)"
              placeholderTextColor="rgba(255,255,255,0.65)"
              value={district}
              onChangeText={setDistrict}
              className="flex-1 py-3 text-base text-white"
            />
          </View>
          <Button title="بحث عن حِرفي" variant="light" onPress={() => goSearch(district ? { district } : {})} />
        </View>
      </GradientHeader>

      <ScrollView className="flex-1 px-4" contentContainerClassName="pb-28 pt-5">
        <Text className="mb-3 text-right text-lg font-bold text-ink-900">الخدمات</Text>

        {isLoading ? (
          <ActivityIndicator className="mt-6" color="#dc2626" />
        ) : (
          <View className="flex-row flex-wrap">
            {categories?.map((category) => (
              <FadeInUp key={category.id} className="w-1/3 p-1.5">
                <Pressable onPress={() => goSearch({ categoryId: category.id })}>
                  <View style={cardShadow} className="items-center gap-2 rounded-3xl bg-white px-2 py-4">
                    <View className="h-14 w-14 items-center justify-center rounded-2xl bg-primary-50">
                      <Text className="text-3xl">{category.icon}</Text>
                    </View>
                    <Text className="text-center text-xs font-medium text-ink-700" numberOfLines={1}>
                      {category.nameAr}
                    </Text>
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
