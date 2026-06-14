import '../global.css';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { queryClient } from '../src/api/query-client';
import { useAuthStore } from '../src/store/auth-store';
import { ensureRTL } from '../src/lib/rtl';
import { BookingQueueSync } from '../src/components/BookingQueueSync';

ensureRTL();

export default function RootLayout() {
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  if (!hasHydrated) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#f97316" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="dark" />
        <BookingQueueSync />
        <Stack screenOptions={{ headerShown: false, animation: 'slide_from_left' }} />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
