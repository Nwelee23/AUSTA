import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { TextField } from '../../src/components/TextField';
import { Button } from '../../src/components/Button';
import { BottomNav } from '../../src/components/BottomNav';
import { CLIENT_NAV_ITEMS } from '../../src/constants/nav';
import { getCategories } from '../../src/api/categories';
import { useAuthStore } from '../../src/store/auth-store';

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
    <SafeAreaView edges={['top']} className="flex-1 bg-white">
      <ScrollView className="flex-1 px-5 pt-4" contentContainerClassName="pb-6">
        <Text className="text-2xl font-extrabold text-ink-900">
          أهلاً، {user?.name ?? 'بك'} 👋
        </Text>
        <Text className="mt-1 text-ink-500">شِنو تحتاج اليوم؟</Text>

        <View className="mt-5 gap-2">
          <TextField
            placeholder="المنطقة (مثال: الكوفة)"
            value={district}
            onChangeText={setDistrict}
          />
          <Button
            title="بحث عن حِرفي"
            onPress={() => goSearch(district ? { district } : {})}
          />
        </View>

        <Text className="mb-3 mt-7 text-lg font-bold text-ink-900">الخدمات</Text>

        {isLoading ? (
          <ActivityIndicator color="#f97316" />
        ) : (
          <View className="flex-row flex-wrap">
            {categories?.map((category) => (
              <Pressable
                key={category.id}
                onPress={() => goSearch({ categoryId: category.id })}
                className="w-1/3 items-center gap-2 px-2 py-3"
              >
                <View className="h-16 w-16 items-center justify-center rounded-2xl bg-primary-50">
                  <Text className="text-3xl">{category.icon}</Text>
                </View>
                <Text className="text-center text-sm text-ink-700">{category.nameAr}</Text>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>

      <BottomNav items={CLIENT_NAV_ITEMS} active="home" />
    </SafeAreaView>
  );
}
