import { useState } from 'react';
import { Image, Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Button } from '../../../src/components/Button';
import { RatingStars } from '../../../src/components/RatingStars';
import { GradientHeader } from '../../../src/components/GradientHeader';
import { Card } from '../../../src/components/Card';
import { Avatar } from '../../../src/components/Avatar';
import { Skeleton } from '../../../src/components/Skeleton';
import { CraftsmanBadges } from '../../../src/components/CraftsmanBadges';
import { ImageViewer } from '../../../src/components/ImageViewer';
import { PulseView } from '../../../src/components/motion';
import { getCraftsman } from '../../../src/api/craftsmen';
import { getCraftsmanReviews } from '../../../src/api/reviews';
import { API_URL } from '../../../src/constants/config';
import { floatShadow } from '../../../src/lib/shadow';

export default function CraftsmanProfileScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [viewer, setViewer] = useState<{ images: string[]; index: number } | null>(null);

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
      <View className="flex-1 bg-ink-50">
        <GradientHeader title="ملف الحِرفي" showBack />
        <View className="gap-4 px-4 pt-4">
          <Card className="items-center gap-3">
            <Skeleton className="h-20 w-20 rounded-full" />
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-3 w-28" />
          </Card>
          <Card className="gap-2">
            <Skeleton className="h-3 w-24 self-end" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-2/3 self-end" />
          </Card>
        </View>
      </View>
    );
  }

  const openWhatsapp = () => {
    if (craftsman.whatsapp) {
      Linking.openURL(`https://wa.me/964${craftsman.whatsapp.slice(1)}`);
    }
  };

  const openMaps = () => {
    const query =
      craftsman.latitude != null && craftsman.longitude != null
        ? `${craftsman.latitude},${craftsman.longitude}`
        : encodeURIComponent(`${craftsman.district} النجف العراق`);
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`);
  };

  return (
    <View className="flex-1 bg-ink-50">
      <GradientHeader title="ملف الحِرفي" showBack />

      <ScrollView className="flex-1 px-4" contentContainerClassName="pb-32 pt-4 gap-4">
        {!craftsman.isAvailable ? (
          <Card className="border border-ink-200 bg-ink-100">
            <Text className="text-right text-sm font-semibold text-ink-600">
              ⏸️ هذا الحِرفي غير متاح لاستقبال طلبات جديدة حالياً
            </Text>
          </Card>
        ) : null}

        {/* بطاقة التعريف */}
        <Card className="items-center">
          <View className="-mt-12">
            <Avatar icon={craftsman.category.icon ?? '🛠️'} size={88} />
          </View>
          <Text className="mt-3 text-xl font-extrabold text-ink-900">{craftsman.user?.name}</Text>
          <Text className="text-ink-500">
            {craftsman.category.nameAr === 'أخرى' && craftsman.customSpecialty
              ? craftsman.customSpecialty
              : craftsman.category.nameAr}{' '}
            • {craftsman.district}
          </Text>
          <View className="mt-2">
            <RatingStars rating={Number(craftsman.ratingAvg)} count={craftsman.ratingCount} size={18} />
          </View>
          <CraftsmanBadges craftsman={craftsman} className="mt-3 justify-center" />
          {craftsman.priceRange ? (
            <View className="mt-2 rounded-full bg-primary-50 px-3 py-1">
              <Text className="text-sm font-bold text-primary-700">{craftsman.priceRange}</Text>
            </View>
          ) : null}
        </Card>

        <Card onPress={openMaps}>
          <View className="flex-row items-center justify-between">
            <Text className="text-lg">🗺️</Text>
            <View className="flex-1 items-end">
              <Text className="text-sm font-bold text-ink-900">الموقع: {craftsman.district}</Text>
              <Text className="text-xs text-primary-600">اضغط لفتح المنطقة في خرائط Google ←</Text>
            </View>
          </View>
        </Card>

        {craftsman.bio ? (
          <Card>
            <Text className="mb-1 text-right text-sm font-bold text-ink-900">نبذة</Text>
            <Text className="text-right leading-6 text-ink-600">{craftsman.bio}</Text>
          </Card>
        ) : null}

        {craftsman.whatsapp ? (
          <Pressable
            onPress={openWhatsapp}
            style={floatShadow}
            className="flex-row items-center justify-center gap-2 rounded-2xl bg-green-500 py-4 active:bg-green-600"
          >
            <Text className="text-base font-bold text-white">💬 تواصل عبر واتساب</Text>
          </Pressable>
        ) : null}

        {craftsman.portfolioUrls && craftsman.portfolioUrls.length > 0 ? (
          <View>
            <Text className="mb-2 text-right text-base font-bold text-ink-900">أعمال سابقة</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row-reverse">
              {craftsman.portfolioUrls.map((url, index) => (
                <Pressable
                  key={url}
                  onPress={() =>
                    setViewer({
                      images: craftsman.portfolioUrls!.map((u) => `${API_URL}${u}`),
                      index,
                    })
                  }
                >
                  <Image source={{ uri: `${API_URL}${url}` }} className="mr-3 h-28 w-28 rounded-2xl bg-ink-100" />
                </Pressable>
              ))}
            </ScrollView>
          </View>
        ) : null}

        <View>
          <Text className="mb-2 text-right text-base font-bold text-ink-900">التقييمات</Text>
          {!reviews || reviews.length === 0 ? (
            <Card>
              <Text className="text-right text-ink-400">لا توجد تقييمات بعد</Text>
            </Card>
          ) : (
            <View className="gap-3">
              {reviews.map((review) => (
                <Card key={review.id}>
                  <View className="flex-row items-center justify-between">
                    <Text className="text-xs text-ink-400">
                      {new Date(review.createdAt).toLocaleDateString('ar-IQ')}
                    </Text>
                    <View className="items-end gap-1">
                      <Text className="text-sm font-bold text-ink-900">{review.client?.name ?? 'عميل'}</Text>
                      <RatingStars rating={review.rating} />
                    </View>
                  </View>
                  {review.comment ? <Text className="mt-1.5 text-right text-ink-600">{review.comment}</Text> : null}
                </Card>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <View className="absolute bottom-0 left-0 right-0 border-t border-ink-100 bg-surface px-5 pb-7 pt-4">
        {craftsman.isAvailable ? (
          <PulseView>
            <Button
              title="اطلب الخدمة"
              onPress={() => router.push({ pathname: '/booking/[craftsmanId]', params: { craftsmanId: craftsman.id } })}
            />
          </PulseView>
        ) : (
          <Button title="غير متاح حالياً" disabled />
        )}
      </View>

      <ImageViewer
        visible={viewer !== null}
        images={viewer?.images ?? []}
        initialIndex={viewer?.index ?? 0}
        onClose={() => setViewer(null)}
      />
    </View>
  );
}
