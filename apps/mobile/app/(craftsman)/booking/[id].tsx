import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '../../../src/components/Button';
import { TextField } from '../../../src/components/TextField';
import { StatusBadge } from '../../../src/components/StatusBadge';
import { RatingStars } from '../../../src/components/RatingStars';
import { getBooking, updateBookingStatus, completeBooking } from '../../../src/api/bookings';
import { BookingStatus, PaymentMethod } from '../../../src/types';

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  [PaymentMethod.CASH]: 'نقداً',
  [PaymentMethod.ONLINE]: 'دفع إلكتروني',
};

export default function CraftsmanBookingDetailScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { id } = useLocalSearchParams<{ id: string }>();

  const { data: booking, isLoading } = useQuery({
    queryKey: ['booking', id],
    queryFn: () => getBooking(id),
  });

  const [showRejectForm, setShowRejectForm] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['booking', id] });
    queryClient.invalidateQueries({ queryKey: ['my-bookings'] });
  };

  const acceptMutation = useMutation({
    mutationFn: () => updateBookingStatus(id, BookingStatus.ACCEPTED),
    onSuccess: invalidate,
    onError: (err: any) => Alert.alert('خطأ', err?.response?.data?.message ?? 'حدث خطأ'),
  });

  const rejectMutation = useMutation({
    mutationFn: () => updateBookingStatus(id, BookingStatus.REJECTED, rejectionReason.trim() || undefined),
    onSuccess: invalidate,
    onError: (err: any) => Alert.alert('خطأ', err?.response?.data?.message ?? 'حدث خطأ'),
  });

  const completeMutation = useMutation({
    mutationFn: () => completeBooking(id),
    onSuccess: invalidate,
    onError: (err: any) => Alert.alert('خطأ', err?.response?.data?.message ?? 'حدث خطأ'),
  });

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
            <Text className="text-lg font-bold text-ink-900">{booking.client.name}</Text>
            <Text className="text-sm text-ink-500">{booking.client.phone}</Text>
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
          <View>
            <Text className="text-right text-xs text-ink-400">تاريخ الطلب</Text>
            <Text className="text-right text-ink-800">
              {new Date(booking.createdAt).toLocaleString('ar-IQ')}
            </Text>
          </View>
        </View>

        {booking.status === BookingStatus.PENDING ? (
          <View className="gap-3">
            <Button title="قبول الطلب" onPress={() => acceptMutation.mutate()} loading={acceptMutation.isPending} />

            {!showRejectForm ? (
              <Button title="رفض الطلب" variant="outline" onPress={() => setShowRejectForm(true)} />
            ) : (
              <View className="gap-2">
                <TextField
                  placeholder="سبب الرفض (اختياري)"
                  value={rejectionReason}
                  onChangeText={setRejectionReason}
                />
                <Button
                  title="تأكيد الرفض"
                  variant="outline"
                  onPress={() => rejectMutation.mutate()}
                  loading={rejectMutation.isPending}
                />
              </View>
            )}
          </View>
        ) : null}

        {booking.status === BookingStatus.ACCEPTED ? (
          <Button title="إنهاء الخدمة" onPress={() => completeMutation.mutate()} loading={completeMutation.isPending} />
        ) : null}

        {booking.status === BookingStatus.REJECTED && booking.rejectionReason ? (
          <View>
            <Text className="text-right text-xs text-ink-400">سبب الرفض</Text>
            <Text className="text-right text-red-600">{booking.rejectionReason}</Text>
          </View>
        ) : null}

        {booking.status === BookingStatus.COMPLETED && booking.review ? (
          <View className="gap-2 rounded-2xl border border-ink-100 p-4">
            <Text className="text-right text-base font-bold text-ink-900">تقييم العميل</Text>
            <RatingStars rating={booking.review.rating} size={20} />
            {booking.review.comment ? (
              <Text className="text-right text-ink-600">{booking.review.comment}</Text>
            ) : null}
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
