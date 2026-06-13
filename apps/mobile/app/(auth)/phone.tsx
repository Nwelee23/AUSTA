import { useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMutation } from '@tanstack/react-query';
import { Button } from '../../src/components/Button';
import { TextField } from '../../src/components/TextField';
import { sendOtp } from '../../src/api/auth';
import { UserRole } from '../../src/types';

const PHONE_REGEX = /^07[3-9]\d{8}$/;

export default function PhoneScreen() {
  const router = useRouter();
  const { role } = useLocalSearchParams<{ role?: UserRole }>();
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  const mutation = useMutation({
    mutationFn: sendOtp,
    onSuccess: () => {
      router.push({ pathname: '/otp', params: { phone, role: role ?? UserRole.CLIENT } });
    },
    onError: (err: any) => {
      setError(err?.response?.data?.message ?? 'حدث خطأ، حاول مرة أخرى');
    },
  });

  const handleSubmit = () => {
    if (!PHONE_REGEX.test(phone)) {
      setError('رقم الموبايل غير صحيح (مثال: 07801234567)');
      return;
    }
    setError('');
    mutation.mutate({ phone });
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 px-6 pt-12">
        <Text className="text-2xl font-bold text-ink-900">رقم الموبايل</Text>
        <Text className="mt-2 mb-6 text-ink-500">
          أدخل رقم موبايلك العراقي لإرسال رمز التحقق
        </Text>

        <TextField
          placeholder="07xxxxxxxxx"
          keyboardType="phone-pad"
          maxLength={11}
          value={phone}
          onChangeText={setPhone}
          error={error}
        />
      </View>

      <View className="px-6 pb-10">
        <Button title="إرسال رمز التحقق" onPress={handleSubmit} loading={mutation.isPending} />
      </View>
    </SafeAreaView>
  );
}
