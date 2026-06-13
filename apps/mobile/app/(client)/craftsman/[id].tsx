import { ActivityIndicator, Image, Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { Button } from '../../../src/components/Button';
import { RatingStars } from '../../../src/components/RatingStars';
import { getCraftsman } from '../../../src/api/craftsmen';
import { getCraftsmanReviews } from '../../../src/api/reviews';
import { API_URL } from '../../../src/constants/config';

export default function CraftsmanProfileScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const { data: craftsman, isLoading } = useQuery({
    queryKey: ['craftsman', id],
    queryFn: () => getCraftsman(id),
  });

  const { data: reviews } = useQuery({
    queryKey: ['reviews', id],
    queryFn: () => getCraftsmanReviews(id),
    enabled: !!craftsman,
  });

  if (isLoading || !craftsman) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator color="#f97316" />
      </SafeAreaView>
    );
  }

  const openWhatsapp = () => {
    if (craftsman.whatsapp) {
      Linking.openURL(`https://wa.me/964${craftsman.whatsapp.slice(1)}`);
    }
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-white">
      <View className="flex-row items-center gap-3 px-5 py-3">
        <Pressable onPress={() => router.back()}>
          <Text className="text-2xl text-ink-700">→</Text>
        </Pressable>
        <Text className="text-lg font-bold text-ink-900">ملف الحِرفي</Text>
      </View>

      <ScrollView className="flex-1 px-5" contentContainerClassName="pb-32">
        <View className="items-center py-4">
          <View className="h-20 w-20 items-center justify-center rounded-full bg-primary-50">
            <Text className="text-4xl">{craftsman.category.icon}</Text>
          </View>
          <Text className="mt-3 text-xl font-extrabold text-ink-900">{craftsman.user?.name}</Text>
          <Text className="text-ink-500">
            {craftsman.category.nameAr} • {craftsman.district}
          </Text>
          <View className="mt-2">
            <RatingStars rating={Number(craftsman.ratingAvg)} count={craftsman.ratingCount} size={18} />
          </View>
          {craftsman.priceRange ? (
            <Text className="mt-2 text-sm text-primary-600">{craftsman.priceRange}</Text>
          ) : null}
        </View>

        {craftsman.bio ? (
          <View className="mt-2 rounded-2xl bg-ink-50 p-4">
            <Text className="text-right text-ink-700">{craftsman.bio}</Text>
          </View>
        ) : null}

        {craftsman.whatsapp ? (
          <Pressable onPress={openWhatsapp} className="mt-4 items-center rounded-xl border border-green-500 py-3">
            <Text className="font-bold text-green-600">تواصل عبر واتساب</Text>
          </Pressable>
        ) : null}

        {craftsman.portfolioUrls && craftsman.portfolioUrls.length > 0 ? (
          <View className="mt-5">
            <Text className="mb-2 text-right text-base font-bold text-ink-900">أعمال سابقة</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row-reverse">
              {craftsman.portfolioUrls.map((url) => (
                <Image
                  key={url}
                  source={{ uri: `${API_URL}${url}` }}
                  className="mr-3 h-28 w-28 rounded-xl bg-ink-100"
                />
              ))}
            </ScrollView>
          </View>
        ) : null}

        <View className="mt-5">
          <Text className="mb-2 text-right text-base font-bold text-ink-900">التقييمات</Text>
          {!reviews || reviews.length === 0 ? (
            <Text className="text-right text-ink-400">لا توجد تقييمات بعد</Text>
          ) : (
            <View className="gap-3">
              {reviews.map((review) => (
                <View key={review.id} className="rounded-xl border border-ink-100 p-3">
                  <RatingStars rating={review.rating} />
                  {review.comment ? (
                    <Text className="mt-1 text-right text-ink-600">{review.comment}</Text>
                  ) : null}
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <View className="absolute bottom-0 left-0 right-0 border-t border-ink-100 bg-white px-5 py-4">
        <Button
          title="اطلب الخدمة"
          onPress={() => router.push({ pathname: '/booking/[craftsmanId]', params: { craftsmanId: craftsman.id } })}
        />
      </View>
    </SafeAreaView>
  );
}
