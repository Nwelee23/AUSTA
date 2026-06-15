import '../global.css';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colorScheme } from 'nativewind';
import { queryClient } from '../src/api/query-client';
import { updatePushToken } from '../src/api/auth';
import { useAuthStore } from '../src/store/auth-store';
import { useThemeStore } from '../src/store/theme-store';
import { ensureRTL } from '../src/lib/rtl';
import { registerForPushNotificationsAsync } from '../src/lib/notifications';
import { BookingQueueSync } from '../src/components/BookingQueueSync';

ensureRTL();

export default function RootLayout() {
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const scheme = useThemeStore((state) => state.scheme);

  // طبّق وضع الألوان (فاتح/داكن) عند تغيّره
  useEffect(() => {
    colorScheme.set(scheme);
  }, [scheme]);

  // سجّل رمز الإشعارات الفورية بعد تسجيل الدخول (يعيد null على الويب/المحاكي)
  useEffect(() => {
    if (!token || !user) return;
    registerForPushNotificationsAsync().then((pushToken) => {
      if (pushToken) updatePushToken(pushToken).catch(() => {});
    });
  }, [token, user]);

  if (!hasHydrated) {
    return (
      <View className="flex-1 items-center justify-center bg-ink-50">
        <ActivityIndicator size="large" color="#dc2626" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        <BookingQueueSync />
        <Stack screenOptions={{ headerShown: false, animation: 'slide_from_left' }} />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
