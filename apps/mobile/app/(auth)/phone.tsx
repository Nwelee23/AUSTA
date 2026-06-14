import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMutation } from '@tanstack/react-query';
import { Button } from '../../src/components/Button';
import { GlassCard } from '../../src/components/GlassCard';
import { GlassTextField } from '../../src/components/GlassTextField';
import { AuthGradientBackground } from '../../src/components/AuthGradientBackground';
import { login } from '../../src/api/auth';
import { useAuthStore } from '../../src/store/auth-store';
import { UserRole } from '../../src/types';

const PHONE_REGEX = /^07\d{9}$/;

export default function PhoneScreen() {
  const router = useRouter();
  const { role } = useLocalSearchParams<{ role?: UserRole }>();
  const setAuth = useAuthStore((state) => state.setAuth);

  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [needsName, setNeedsName] = useState(false);
  const [error, setError] = useState('');

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      setAuth(data.accessToken, data.user);
      router.replace(data.user.role === UserRole.CRAFTSMAN ? '/dashboard' : '/home');
    },
    onError: (err: any) => {
      const message = err?.response?.data?.message ?? 'حدث خطأ، حاول مرة أخرى';
      const msg = Array.isArray(message) ? message[0] : message;
      if (typeof msg === 'string' && msg.includes('الاسم والدور')) {
        setNeedsName(true);
        setError('حساب جديد — أدخل اسمك لإكمال التسجيل');
        return;
      }
      setError(msg);
    },
  });

  const handleSubmit = () => {
    if (!PHONE_REGEX.test(phone)) {
      setError('رقم الموبايل غير صحيح (مثال: 07801234567)');
      return;
    }
    if (needsName && name.trim().length < 2) {
      setError('أدخل اسمك الكامل');
      return;
    }
    setError('');
    mutation.mutate({
      phone,
      role: role ?? UserRole.CLIENT,
      ...(name.trim() ? { name: name.trim() } : {}),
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
            <Text className="text-right text-2xl font-bold text-white">تسجيل الدخول</Text>
            <Text className="text-right text-white/70">أدخل رقم موبايلك للدخول الفوري</Text>

            <GlassTextField
              label="رقم الموبايل"
              placeholder="07xxxxxxxxx"
              keyboardType="phone-pad"
              maxLength={11}
              value={phone}
              onChangeText={setPhone}
              error={!needsName ? error : undefined}
            />

            {needsName ? (
              <GlassTextField
                label="الاسم الكامل"
                placeholder="مثال: محمد علي"
                value={name}
                onChangeText={setName}
                error={error}
              />
            ) : null}

            <Button title="دخول" variant="light" onPress={handleSubmit} loading={mutation.isPending} />
          </GlassCard>
        </View>
      </SafeAreaView>
    </AuthGradientBackground>
  );
}
