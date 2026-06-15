import { useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '../../../src/components/Button';
import { TextField } from '../../../src/components/TextField';
import { StatusBadge } from '../../../src/components/StatusBadge';
import { BookingStepper } from '../../../src/components/BookingStepper';
import { RatingStars } from '../../../src/components/RatingStars';
import { GradientHeader } from '../../../src/components/GradientHeader';
import { Card } from '../../../src/components/Card';
import { Avatar } from '../../../src/components/Avatar';
import { Skeleton } from '../../../src/components/Skeleton';
import { InfoRow } from '../../../src/components/InfoRow';
import { getBooking, updateBookingStatus, completeBooking } from '../../../src/api/bookings';
import { BookingStatus, PaymentMethod } from '../../../src/types';

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  [PaymentMethod.CASH]: 'نقداً',
  [PaymentMethod.ONLINE]: 'دفع إلكتروني',
};

export default function CraftsmanBookingDetailScreen() {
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
          </Card>
        </View>
      </View>
    );
  }

  const contactClient = () => {
    if (booking.client.phone) Linking.openURL(`tel:${booking.client.phone}`);
    else if (booking.client.email) Linking.openURL(`mailto:${booking.client.email}`);
  };

  return (
    <View className="flex-1 bg-ink-50">
      <GradientHeader title="تفاصيل الطلب" showBack />

      <ScrollView className="flex-1 px-4" contentContainerClassName="gap-4 pb-8 pt-5">
        <Card>
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2">
              <StatusBadge status={booking.status} />
              {booking.isUrgent ? (
                <View className="rounded-full bg-red-100 px-2 py-0.5">
                  <Text className="text-xs font-bold text-red-600">🚨 عاجل</Text>
                </View>
              ) : null}
            </View>
            <View className="flex-row items-center gap-2">
              <View className="items-end">
                <Text className="text-lg font-bold text-ink-900">{booking.client.name}</Text>
                <Text className="text-sm text-ink-500">{booking.client.phone ?? booking.client.email}</Text>
              </View>
              <Avatar label={booking.client.name?.charAt(0) ?? '؟'} size={48} />
            </View>
          </View>
          {booking.client.phone || booking.client.email ? (
            <Pressable
              onPress={contactClient}
              className="mt-3 flex-row items-center justify-center gap-2 rounded-2xl bg-primary-50 py-3 active:bg-primary-100"
            >
              <Text className="font-bold text-primary-700">
                {booking.client.phone ? '📞 اتصل بالعميل' : '📧 راسل العميل'}
              </Text>
            </Pressable>
          ) : null}
        </Card>

        <Card>
          <BookingStepper status={booking.status} />
        </Card>

        <Card className="gap-3">
          <InfoRow icon="📝" label="الوصف" value={booking.description} />
          <InfoRow icon="📍" label="المنطقة" value={booking.district} />
          {booking.address ? <InfoRow icon="🏠" label="العنوان" value={booking.address} /> : null}
          {booking.nearestLandmark ? <InfoRow icon="🧭" label="أقرب نقطة دالة" value={booking.nearestLandmark} /> : null}
          {booking.preferredTime ? (
            <InfoRow icon="🕐" label="الوقت المفضّل" value={new Date(booking.preferredTime).toLocaleString('ar-IQ')} />
          ) : null}
          <InfoRow icon="💳" label="طريقة الدفع" value={PAYMENT_LABELS[booking.paymentMethod]} />
          <InfoRow icon="🗓️" label="تاريخ الطلب" value={new Date(booking.createdAt).toLocaleString('ar-IQ')} />
        </Card>

        {booking.status === BookingStatus.PENDING ? (
          <View className="gap-3">
            <Button title="قبول الطلب" onPress={() => acceptMutation.mutate()} loading={acceptMutation.isPending} />
            {!showRejectForm ? (
              <Button title="رفض الطلب" variant="outline" onPress={() => setShowRejectForm(true)} />
            ) : (
              <Card className="gap-2">
                <TextField
                  label="سبب الرفض (اختياري)"
                  placeholder="مثال: مشغول هذا اليوم"
                  value={rejectionReason}
                  onChangeText={setRejectionReason}
                />
                <Button
                  title="تأكيد الرفض"
                  variant="outline"
                  onPress={() => rejectMutation.mutate()}
                  loading={rejectMutation.isPending}
                />
              </Card>
            )}
          </View>
        ) : null}

        {booking.status === BookingStatus.ACCEPTED ? (
          <Button title="إنهاء الخدمة" onPress={() => completeMutation.mutate()} loading={completeMutation.isPending} />
        ) : null}

        {booking.status === BookingStatus.REJECTED && booking.rejectionReason ? (
          <Card>
            <Text className="text-right text-xs text-ink-400">سبب الرفض</Text>
            <Text className="text-right text-red-600">{booking.rejectionReason}</Text>
          </Card>
        ) : null}

        {booking.status === BookingStatus.COMPLETED && booking.review ? (
          <Card className="gap-2">
            <Text className="text-right text-base font-bold text-ink-900">تقييم العميل</Text>
            <RatingStars rating={booking.review.rating} size={20} />
            {booking.review.comment ? <Text className="text-right text-ink-600">{booking.review.comment}</Text> : null}
          </Card>
        ) : null}
      </ScrollView>
    </View>
  );
}
