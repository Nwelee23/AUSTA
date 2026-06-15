import { Stack } from 'expo-router';

export default function ClientLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_left' }}>
      {/* شاشات التبويب السفلي تُستبدل عبر replace — انتقال سريع بلا انزلاق */}
      <Stack.Screen name="home" options={{ animation: 'fade' }} />
      <Stack.Screen name="bookings" options={{ animation: 'fade' }} />
      <Stack.Screen name="profile" options={{ animation: 'fade' }} />
    </Stack>
  );
}
