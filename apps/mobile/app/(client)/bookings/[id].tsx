import { useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '../../../src/components/Button';
import { TextField } from '../../../src/components/TextField';
import { StatusBadge } from '../../../src/components/StatusBadge';
import { BookingStepper } from '../../../src/components/BookingStepper';
import { RatingStars } from '../../../src/components/RatingStars';
import { RatingInput } from '../../../src/components/RatingInput';
import { GradientHeader } from '../../../src/components/GradientHeader';
import { Card } from '../../../src/components/Card';
import { Avatar } from '../../../src/components/Avatar';
import { Skeleton } from '../../../src/components/Skeleton';
import { getBooking, updateBookingStatus } from '../../../src/api/bookings';
import { createReview } from '../../../src/api/reviews';
import { BookingStatus, PaymentMethod } from '../../../src/types';

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  [PaymentMethod.CASH]: 'نقداً',
  [PaymentMethod.ONLINE]: 'دفع إلكتروني',
};

function InfoRow({ label, value, danger }: { label: string; value: string; danger?: boolean }) {
  return (
    <View className="border-b border-ink-50 pb-2.5">
      <Text className="text-right text-xs text-ink-400">{label}</Text>
      <Text className={`text-right ${danger ? 'text-red-600' : 'text-ink-800'}`}>{value}</Text>
    </View>
  );
}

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
      <View className="flex-1 bg-ink-50">
        <GradientHeader title="تفاصيل الطلب" showBack />
        <View className="gap-4 px-4 pt-5">
          <Card className="gap-3">
            <Skeleton className="h-5 w-40 self-end" />
            <Skeleton className="h-3 w-24 self-end" />
          </Card>
          <Card className="gap-2">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-2/3 self-end" />
            <Skeleton className="h-3 w-1/2 self-end" />
          </Card>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-ink-50">
      <GradientHeader title="تفاصيل الطلب" showBack />

      <ScrollView className="flex-1 px-4" contentContainerClassName="gap-4 pb-8 pt-5">
        <Card>
          <View className="flex-row items-center justify-between">
            <StatusBadge status={booking.status} />
            <View className="flex-row items-center gap-2">
              <View className="items-end">
                <Text className="text-lg font-bold text-ink-900">{booking.craftsman.user?.name}</Text>
                <Text className="text-sm text-ink-500">{booking.craftsman.category.nameAr}</Text>
              </View>
              <Avatar icon={booking.craftsman.category.icon ?? '🛠️'} size={48} />
            </View>
          </View>
        </Card>

        <Card>
          <BookingStepper status={booking.status} />
        </Card>

        <Card className="gap-2.5">
          <InfoRow label="الوصف" value={booking.description} />
          <InfoRow label="المنطقة" value={booking.district} />
          {booking.address ? <InfoRow label="العنوان" value={booking.address} /> : null}
          {booking.nearestLandmark ? <InfoRow label="أقرب نقطة دالة" value={booking.nearestLandmark} /> : null}
          <InfoRow label="طريقة الدفع" value={PAYMENT_LABELS[booking.paymentMethod]} />
          {booking.status === BookingStatus.REJECTED && booking.rejectionReason ? (
            <InfoRow label="سبب الرفض" value={booking.rejectionReason} danger />
          ) : null}
          <View>
            <Text className="text-right text-xs text-ink-400">تاريخ الطلب</Text>
            <Text className="text-right text-ink-800">{new Date(booking.createdAt).toLocaleString('ar-IQ')}</Text>
          </View>
        </Card>

        {booking.status === BookingStatus.PENDING ? (
          <Button title="إلغاء الطلب" variant="outline" onPress={handleCancel} loading={cancelMutation.isPending} />
        ) : null}

        {booking.status === BookingStatus.COMPLETED ? (
          booking.review ? (
            <Card className="gap-2">
              <Text className="text-right text-base font-bold text-ink-900">تقييمك</Text>
              <RatingStars rating={booking.review.rating} size={20} />
              {booking.review.comment ? <Text className="text-right text-ink-600">{booking.review.comment}</Text> : null}
            </Card>
          ) : (
            <Card className="gap-3">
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
            </Card>
          )
        ) : null}
      </ScrollView>
    </View>
  );
}
