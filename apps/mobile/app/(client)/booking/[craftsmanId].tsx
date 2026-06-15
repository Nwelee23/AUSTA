import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import NetInfo from '@react-native-community/netinfo';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Button } from '../../../src/components/Button';
import { TextField } from '../../../src/components/TextField';
import { GradientHeader } from '../../../src/components/GradientHeader';
import { Card } from '../../../src/components/Card';
import { getCraftsman } from '../../../src/api/craftsmen';
import { createBooking, type CreateBookingInput } from '../../../src/api/bookings';
import { useBookingQueueStore } from '../../../src/store/booking-queue-store';
import { PaymentMethod } from '../../../src/types';

const FRIDAY = 5;

export default function CreateBookingScreen() {
  const router = useRouter();
  const { craftsmanId } = useLocalSearchParams<{ craftsmanId: string }>();

  const { data: craftsman } = useQuery({
    queryKey: ['craftsman', craftsmanId],
    queryFn: () => getCraftsman(craftsmanId),
  });

  const [description, setDescription] = useState('');
  const [district, setDistrict] = useState('');
  const [address, setAddress] = useState('');
  const [nearestLandmark, setNearestLandmark] = useState('');
  const [preferredTime, setPreferredTime] = useState<Date | null>(null);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.CASH);
  const [isUrgent, setIsUrgent] = useState(false);
  const [error, setError] = useState('');
  const enqueueBooking = useBookingQueueStore((state) => state.enqueue);

  useEffect(() => {
    if (craftsman && !district) setDistrict(craftsman.district);
  }, [craftsman]);

  const mutation = useMutation({
    mutationFn: createBooking,
    onSuccess: () => {
      Alert.alert('تم إرسال الطلب', 'سيتم إشعارك عند رد الحِرفي');
      router.replace('/bookings');
    },
    onError: (err: any) => {
      setError(err?.response?.data?.message ?? 'حدث خطأ، حاول مرة أخرى');
    },
  });

  const handleSubmit = async () => {
    if (description.trim().length < 10) {
      setError('وصف الطلب يجب أن يكون 10 أحرف على الأقل');
      return;
    }
    if (district.trim().length < 2) {
      setError('أدخل المنطقة');
      return;
    }
    setError('');

    const input: CreateBookingInput = {
      craftsmanId,
      description: description.trim(),
      district: district.trim(),
      address: address.trim() || undefined,
      nearestLandmark: nearestLandmark.trim() || undefined,
      preferredTime: preferredTime?.toISOString(),
      paymentMethod,
      isUrgent,
    };

    const netState = await NetInfo.fetch();
    if (!netState.isConnected) {
      enqueueBooking(input);
      Alert.alert('لا يوجد اتصال بالإنترنت', 'سيتم إرسال طلبك تلقائياً عند توفر الاتصال');
      router.replace('/bookings');
      return;
    }

    mutation.mutate(input);
  };

  const onChangePreferredTime = (event: DateTimePickerEvent, selected?: Date) => {
    setShowTimePicker(false);
    if (event.type === 'set' && selected) {
      setPreferredTime(selected);
    }
  };

  const payOption = (method: PaymentMethod, label: string) => {
    const selected = paymentMethod === method;
    return (
      <Pressable
        onPress={() => setPaymentMethod(method)}
        className={`flex-1 items-center rounded-2xl border py-3.5 ${
          selected ? 'border-primary-600 bg-primary-50' : 'border-ink-100 bg-ink-50'
        }`}
      >
        <Text className={selected ? 'font-bold text-primary-700' : 'text-ink-600'}>{label}</Text>
      </Pressable>
    );
  };

  return (
    <View className="flex-1 bg-ink-50">
      <GradientHeader
        title="طلب خدمة"
        subtitle={craftsman ? `من ${craftsman.user?.name}` : undefined}
        showBack
      />

      <ScrollView className="flex-1 px-4" contentContainerClassName="gap-4 pb-8 pt-5">
        <Card className="gap-4">
          <TextField
            label="وصف المشكلة / الخدمة المطلوبة"
            placeholder="مثال: أحتاج تصليح أنبوب ماء مكسور في الحمام"
            multiline
            numberOfLines={4}
            style={{ textAlignVertical: 'top', minHeight: 100 }}
            value={description}
            onChangeText={setDescription}
          />
          <TextField label="المنطقة" placeholder="مثال: الكوفة" value={district} onChangeText={setDistrict} />
          <TextField
            label="العنوان التفصيلي (اختياري)"
            placeholder="مثال: شارع الجامعة، بيت 45"
            value={address}
            onChangeText={setAddress}
          />
          <TextField
            label="أقرب نقطة دالة (اختياري)"
            placeholder="مثال: قرب جامع الحيدرية أو مدرسة..."
            value={nearestLandmark}
            onChangeText={setNearestLandmark}
          />
        </Card>

        <Card>
          <Text className="mb-1.5 text-right text-sm font-semibold text-ink-700">الوقت المفضّل (اختياري)</Text>
          <View className="flex-row-reverse gap-2">
            <Pressable
              onPress={() => setShowTimePicker(true)}
              className="flex-1 items-center rounded-2xl border border-ink-100 bg-ink-50 py-3.5"
            >
              <Text className="text-ink-700">
                {preferredTime ? preferredTime.toLocaleString('ar-IQ') : 'اختر وقتاً مناسباً'}
              </Text>
            </Pressable>
            {preferredTime ? (
              <Pressable
                onPress={() => setPreferredTime(null)}
                className="items-center justify-center rounded-2xl border border-ink-100 bg-ink-50 px-4"
              >
                <Text className="text-ink-500">✕</Text>
              </Pressable>
            ) : null}
          </View>
          {preferredTime && preferredTime.getDay() === FRIDAY ? (
            <Text className="mt-2 text-right text-xs text-amber-600">
              📌 يوم الجمعة عطلة لدى أغلب الحِرفيين، قد يتأخر الرد
            </Text>
          ) : null}
          {showTimePicker ? (
            <DateTimePicker
              value={preferredTime ?? new Date()}
              mode="datetime"
              minimumDate={new Date()}
              onChange={onChangePreferredTime}
            />
          ) : null}
        </Card>

        <Card>
          <View className="flex-row items-center justify-between">
            <Switch
              value={isUrgent}
              onValueChange={setIsUrgent}
              trackColor={{ true: '#dc2626', false: '#cbd5e1' }}
            />
            <Text className="text-right text-sm font-semibold text-ink-700">⚡ هل الطلب عاجل/طارئ؟</Text>
          </View>
          <Text className="mt-2 text-right text-xs text-ink-500">
            للحالات الطارئة (تسرب مياه، انقطاع كهرباء كامل...) — قد يستجيب الحِرفي بأولوية أعلى وقد
            يُحتسب أجر إضافي
          </Text>
        </Card>

        <Card>
          <Text className="mb-1.5 text-right text-sm font-semibold text-ink-700">طريقة الدفع</Text>
          <View className="flex-row-reverse gap-2">
            {payOption(PaymentMethod.CASH, 'نقداً')}
            {payOption(PaymentMethod.ONLINE, 'دفع إلكتروني')}
          </View>
        </Card>

        {error ? <Text className="text-right text-sm text-red-500">{error}</Text> : null}

        <Button title="إرسال الطلب" onPress={handleSubmit} loading={mutation.isPending} />
      </ScrollView>
    </View>
  );
}
