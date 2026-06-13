import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '../../../src/components/Button';
import { TextField } from '../../../src/components/TextField';
import { StatusBadge } from '../../../src/components/StatusBadge';
import { RatingStars } from '../../../src/components/RatingStars';
import { RatingInput } from '../../../src/components/RatingInput';
import { getBooking, updateBookingStatus } from '../../../src/api/bookings';
import { createReview } from '../../../src/api/reviews';
import { BookingStatus, PaymentMethod } from '../../../src/types';

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  [PaymentMethod.CASH]: 'نقداً',
  [PaymentMethod.ONLINE]: 'دفع إلكتروني',
};

export default function ClientBookingDetailScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { id } = useLocalSearchParams<{ id: string }>();

  const { data: booking, isLoading } = useQuery({
    queryKey: ['booking', id],
    queryFn: () => getBooking(id),
  });

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const cancelMutation = useMutation({
    mutationFn: () => updateBookingStatus(id, BookingStatus.CANCELLED),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['booking', id] });
      queryClient.invalidateQueries({ queryKey: ['my-bookings'] });
    },
    onError: (err: any) => Alert.alert('خطأ', err?.response?.data?.message ?? 'حدث خطأ'),
  });

  const reviewMutation = useMutation({
    mutationFn: () => createReview({ bookingId: id, rating, comment: comment.trim() || undefined }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['booking', id] });
      Alert.alert('شكراً لك', 'تم إرسال تقييمك بنجاح');
    },
    onError: (err: any) => Alert.alert('خطأ', err?.response?.data?.message ?? 'حدث خطأ'),
  });

  const handleCancel = () => {
    Alert.alert('إلغاء الطلب', 'هل تريد إلغاء هذا الطلب؟', [
      { text: 'تراجع', style: 'cancel' },
      { text: 'نعم، إلغاء', style: 'destructive', onPress: () => cancelMutation.mutate() },
    ]);
  };

  if (isLoading || !booking) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator color="#f97316" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-white">
      <View className="flex-row items-center gap-3 px-5 py-3">
        <Pressable onPress={() => router.back()}>
          <Text className="text-2xl text-ink-700">→</Text>
        </Pressable>
        <Text className="text-lg font-bold text-ink-900">تفاصيل الطلب</Text>
      </View>

      <ScrollView className="flex-1 px-5" contentContainerClassName="gap-4 pb-6">
        <View className="flex-row-reverse items-center justify-between">
          <View className="items-end">
            <Text className="text-lg font-bold text-ink-900">{booking.craftsman.user?.name}</Text>
            <Text className="text-sm text-ink-500">{booking.craftsman.category.nameAr}</Text>
          </View>
          <StatusBadge status={booking.status} />
        </View>

        <View className="gap-3 rounded-2xl bg-ink-50 p-4">
          <View>
            <Text className="text-right text-xs text-ink-400">الوصف</Text>
            <Text className="text-right text-ink-800">{booking.description}</Text>
          </View>
          <View>
            <Text className="text-right text-xs text-ink-400">المنطقة</Text>
            <Text className="text-right text-ink-800">{booking.district}</Text>
          </View>
          {booking.address ? (
            <View>
              <Text className="text-right text-xs text-ink-400">العنوان</Text>
              <Text className="text-right text-ink-800">{booking.address}</Text>
            </View>
          ) : null}
          <View>
            <Text className="text-right text-xs text-ink-400">طريقة الدفع</Text>
            <Text className="text-right text-ink-800">{PAYMENT_LABELS[booking.paymentMethod]}</Text>
          </View>
          {booking.status === BookingStatus.REJECTED && booking.rejectionReason ? (
            <View>
              <Text className="text-right text-xs text-ink-400">سبب الرفض</Text>
              <Text className="text-right text-red-600">{booking.rejectionReason}</Text>
            </View>
          ) : null}
          <View>
            <Text className="text-right text-xs text-ink-400">تاريخ الطلب</Text>
            <Text className="text-right text-ink-800">
              {new Date(booking.createdAt).toLocaleString('ar-IQ')}
            </Text>
          </View>
        </View>

        {booking.status === BookingStatus.PENDING ? (
          <Button title="إلغاء الطلب" variant="outline" onPress={handleCancel} loading={cancelMutation.isPending} />
        ) : null}

        {booking.status === BookingStatus.COMPLETED ? (
          booking.review ? (
            <View className="gap-2 rounded-2xl border border-ink-100 p-4">
              <Text className="text-right text-base font-bold text-ink-900">تقييمك</Text>
              <RatingStars rating={booking.review.rating} size={20} />
              {booking.review.comment ? (
                <Text className="text-right text-ink-600">{booking.review.comment}</Text>
              ) : null}
            </View>
          ) : (
            <View className="gap-3 rounded-2xl border border-ink-100 p-4">
              <Text className="text-right text-base font-bold text-ink-900">قيّم الخدمة</Text>
              <View className="items-end">
                <RatingInput value={rating} onChange={setRating} />
              </View>
              <TextField
                placeholder="اكتب تعليقك (اختياري)"
                multiline
                numberOfLines={3}
                style={{ textAlignVertical: 'top', minHeight: 80 }}
                value={comment}
                onChangeText={setComment}
              />
              <Button title="إرسال التقييم" onPress={() => reviewMutation.mutate()} loading={reviewMutation.isPending} />
            </View>
          )
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
