import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMutation } from '@tanstack/react-query';
import { Button } from '../../src/components/Button';
import { GlassCard } from '../../src/components/GlassCard';
import { GlassTextField } from '../../src/components/GlassTextField';
import { AuthGradientBackground } from '../../src/components/AuthGradientBackground';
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
    <AuthGradientBackground>
      <SafeAreaView className="flex-1 px-6">
        <View className="flex-row pt-2">
          <Pressable
            onPress={() => router.back()}
            className="h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10"
          >
            <Text className="text-xl text-white">→</Text>
          </Pressable>
        </View>

        <View className="flex-1 items-center justify-center">
          <View className="mb-8 items-center">
            <Text className="text-4xl font-extrabold text-white">أُسطى</Text>
          </View>

          <GlassCard className="w-full">
            <Text className="text-right text-2xl font-bold text-white">رمز التحقق</Text>
            <Text className="text-right text-white/70">أدخل الرمز المرسل إلى {phone}</Text>

            <GlassTextField
              placeholder="1234"
              keyboardType="number-pad"
              maxLength={4}
              value={code}
              onChangeText={setCode}
              error={!needsRegistration ? error : undefined}
            />

            {needsRegistration ? (
              <View className="gap-3">
                <Text className="text-right text-white/80">مستخدم جديد — أدخل اسمك لإكمال التسجيل</Text>
                <GlassTextField placeholder="الاسم الكامل" value={name} onChangeText={setName} error={error} />
              </View>
            ) : null}

            <Button title="تأكيد" variant="light" onPress={handleSubmit} loading={mutation.isPending} />
          </GlassCard>
        </View>
      </SafeAreaView>
    </AuthGradientBackground>
  );
}
