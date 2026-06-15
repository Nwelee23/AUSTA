import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMutation } from '@tanstack/react-query';
import { Button } from '../../src/components/Button';
import { GlassCard } from '../../src/components/GlassCard';
import { AuthGradientBackground } from '../../src/components/AuthGradientBackground';
import { login } from '../../src/api/auth';
import { useAuthStore } from '../../src/store/auth-store';
import { UserRole } from '../../src/types';

const DEMO = {
  client: { email: 'client@austa.iq', name: 'مستخدم تجربة', role: UserRole.CLIENT },
  craftsman: { email: 'craftsman@austa.iq', name: 'حِرفي تجربة', role: UserRole.CRAFTSMAN },
  admin: { email: 'admin@austa.iq', name: 'مدير النظام', role: UserRole.ADMIN },
};

export default function WelcomeScreen() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);

  // أنميشن دخول الشعار: ظهور تدريجي + تكبير، مع توهّج نابض حوله
  const enter = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: 700,
      easing: Easing.out(Easing.back(1.4)),
      useNativeDriver: true,
    }).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ]),
    ).start();
  }, [enter, glow]);

  const goToLogin = (role: UserRole) => {
    router.push({ pathname: '/email', params: { role } });
  };

  const [demoError, setDemoError] = useState('');

  const demoMutation = useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      setAuth(data.accessToken, data.user);
      if (data.user.role === UserRole.ADMIN) router.replace('/admin-dashboard');
      else if (data.user.role === UserRole.CRAFTSMAN) router.replace('/dashboard');
      else router.replace('/home');
    },
    onError: () => {
      setDemoError('تعذّر الاتصال بالخادم. تأكد أن الخادم (Backend) يعمل على المنفذ 3000.');
    },
  });

  const demoLogin = (creds: (typeof DEMO)[keyof typeof DEMO]) => {
    setDemoError('');
    demoMutation.mutate(creds);
  };

  const glowStyle = {
    opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.25, 0.6] }),
    transform: [{ scale: glow.interpolate({ inputRange: [0, 1], outputRange: [1, 1.25] }) }],
  };

  const enterStyle = {
    opacity: enter,
    transform: [
      { scale: enter.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) },
      { translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) },
    ],
  };

  return (
    <AuthGradientBackground>
      <SafeAreaView className="flex-1 px-6">
        <View className="flex-1 items-center justify-center">
          <View className="items-center justify-center">
            {/* هالة التوهّج */}
            <Animated.View
              pointerEvents="none"
              style={[
                { position: 'absolute', width: 160, height: 160, borderRadius: 80, backgroundColor: '#fff' },
                glowStyle,
              ]}
            />
            <Animated.View
              style={[enterStyle]}
              className="h-24 w-24 items-center justify-center rounded-3xl border border-white/30 bg-white/10"
            >
              <Text className="text-5xl">🛠️</Text>
            </Animated.View>
          </View>

          <Animated.View style={enterStyle} className="items-center">
            <Text className="mt-6 text-6xl font-extrabold text-white">أُسطى</Text>
            <Text className="mt-3 text-center text-lg text-white/90">منصة تربطك بأفضل الحِرفيين في النجف</Text>
            <Text className="mt-1 text-center text-base text-white/70">سباك، كهربائي, نجار، وأكثر — بضغطة واحدة</Text>
          </Animated.View>
        </View>

        <GlassCard className="mb-4">
          <Button title="أبحث عن حِرفي" variant="light" onPress={() => goToLogin(UserRole.CLIENT)} />
          <Button title="أنا حِرفي وأقدّم خدمة" variant="glass" onPress={() => goToLogin(UserRole.CRAFTSMAN)} />
        </GlassCard>

        {/* دخول سريع للتجربة */}
        <View className="mb-8">
          <Text className="mb-2 text-center text-sm text-white/70">تجربة سريعة بدون تسجيل</Text>
          <View className="flex-row gap-2">
            <Pressable
              onPress={() => demoLogin(DEMO.client)}
              disabled={demoMutation.isPending}
              className="flex-1 items-center rounded-2xl border border-white/40 bg-white/15 py-3 active:bg-white/25"
            >
              <Text className="font-bold text-white">🧑 دخول كعميل</Text>
            </Pressable>
            <Pressable
              onPress={() => demoLogin(DEMO.craftsman)}
              disabled={demoMutation.isPending}
              className="flex-1 items-center rounded-2xl border border-white/40 bg-white/15 py-3 active:bg-white/25"
            >
              <Text className="font-bold text-white">🔧 دخول كحِرفي</Text>
            </Pressable>
            <Pressable
              onPress={() => demoLogin(DEMO.admin)}
              disabled={demoMutation.isPending}
              className="flex-1 items-center rounded-2xl border border-white/40 bg-white/15 py-3 active:bg-white/25"
            >
              <Text className="font-bold text-white">🛡️ دخول كأدمن</Text>
            </Pressable>
          </View>
          {demoMutation.isPending ? (
            <Text className="mt-2 text-center text-sm text-white/80">جارٍ الدخول...</Text>
          ) : null}
          {demoError ? <Text className="mt-2 text-center text-sm text-red-100">{demoError}</Text> : null}
        </View>
      </SafeAreaView>
    </AuthGradientBackground>
  );
}
