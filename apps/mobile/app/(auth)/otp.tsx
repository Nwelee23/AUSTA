import { useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMutation } from '@tanstack/react-query';
import { Button } from '../../src/components/Button';
import { TextField } from '../../src/components/TextField';
import { verifyOtp } from '../../src/api/auth';
import { useAuthStore } from '../../src/store/auth-store';
import { UserRole } from '../../src/types';

export default function OtpScreen() {
  const router = useRouter();
  const { phone, role } = useLocalSearchParams<{ phone: string; role?: UserRole }>();
  const setAuth = useAuthStore((state) => state.setAuth);

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [needsRegistration, setNeedsRegistration] = useState(false);
  const [error, setError] = useState('');

  const mutation = useMutation({
    mutationFn: verifyOtp,
    onSuccess: (data) => {
      setAuth(data.accessToken, data.user);
      router.replace('/');
    },
    onError: (err: any) => {
      const message = err?.response?.data?.message ?? 'حدث خطأ، حاول مرة أخرى';
      if (message.includes('الاسم والدور مطلوبان')) {
        setNeedsRegistration(true);
        setError('');
        return;
      }
      setError(message);
    },
  });

  const handleSubmit = () => {
    if (code.length !== 4) {
      setError('أدخل رمز التحقق المكوّن من 4 أرقام');
      return;
    }
    if (needsRegistration && name.trim().length < 2) {
      setError('أدخل اسمك الكامل');
      return;
    }
    setError('');
    mutation.mutate({
      phone,
      code,
      ...(needsRegistration ? { name: name.trim(), role: role ?? UserRole.CLIENT } : {}),
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 px-6 pt-12">
        <Text className="text-2xl font-bold text-ink-900">رمز التحقق</Text>
        <Text className="mt-2 mb-6 text-ink-500">
          أدخل الرمز المرسل إلى {phone}
        </Text>

        <TextField
          placeholder="1234"
          keyboardType="number-pad"
          maxLength={4}
          value={code}
          onChangeText={setCode}
          error={!needsRegistration ? error : undefined}
        />

        {needsRegistration ? (
          <View className="mt-4">
            <Text className="mb-3 text-right text-ink-600">
              مستخدم جديد — أدخل اسمك لإكمال التسجيل
            </Text>
            <TextField placeholder="الاسم الكامل" value={name} onChangeText={setName} error={error} />
          </View>
        ) : null}
      </View>

      <View className="px-6 pb-10">
        <Button title="تأكيد" onPress={handleSubmit} loading={mutation.isPending} />
      </View>
    </SafeAreaView>
  );
}
