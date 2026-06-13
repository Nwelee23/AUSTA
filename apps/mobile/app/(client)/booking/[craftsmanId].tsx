import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Button } from '../../../src/components/Button';
import { TextField } from '../../../src/components/TextField';
import { getCraftsman } from '../../../src/api/craftsmen';
import { createBooking } from '../../../src/api/bookings';
import { PaymentMethod } from '../../../src/types';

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
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.CASH);
  const [error, setError] = useState('');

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

  const handleSubmit = () => {
    if (description.trim().length < 10) {
      setError('وصف الطلب يجب أن يكون 10 أحرف على الأقل');
      return;
    }
    if (district.trim().length < 2) {
      setError('أدخل المنطقة');
      return;
    }
    setError('');
    mutation.mutate({
      craftsmanId,
      description: description.trim(),
      district: district.trim(),
      address: address.trim() || undefined,
      paymentMethod,
    });
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-white">
      <View className="flex-row items-center gap-3 px-5 py-3">
        <Pressable onPress={() => router.back()}>
          <Text className="text-2xl text-ink-700">→</Text>
        </Pressable>
        <Text className="text-lg font-bold text-ink-900">
          طلب خدمة {craftsman ? `من ${craftsman.user?.name}` : ''}
        </Text>
      </View>

      <ScrollView className="flex-1 px-5" contentContainerClassName="gap-4 pb-6">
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

        <View>
          <Text className="mb-1.5 text-right text-sm font-medium text-ink-700">طريقة الدفع</Text>
          <View className="flex-row-reverse gap-2">
            <Pressable
              onPress={() => setPaymentMethod(PaymentMethod.CASH)}
              className={`flex-1 items-center rounded-xl border py-3 ${
                paymentMethod === PaymentMethod.CASH ? 'border-primary-600 bg-primary-50' : 'border-ink-200'
              }`}
            >
              <Text className={paymentMethod === PaymentMethod.CASH ? 'font-bold text-primary-600' : 'text-ink-600'}>
                نقداً
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setPaymentMethod(PaymentMethod.ONLINE)}
              className={`flex-1 items-center rounded-xl border py-3 ${
                paymentMethod === PaymentMethod.ONLINE ? 'border-primary-600 bg-primary-50' : 'border-ink-200'
              }`}
            >
              <Text className={paymentMethod === PaymentMethod.ONLINE ? 'font-bold text-primary-600' : 'text-ink-600'}>
                دفع إلكتروني
              </Text>
            </Pressable>
          </View>
        </View>

        {error ? <Text className="text-right text-sm text-red-500">{error}</Text> : null}

        <Button title="إرسال الطلب" onPress={handleSubmit} loading={mutation.isPending} />
      </ScrollView>
    </SafeAreaView>
  );
}
