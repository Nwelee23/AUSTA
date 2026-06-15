import { Stack } from 'expo-router';

export default function CraftsmanLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_left' }}>
      {/* شاشات التبويب السفلي تُستبدل عبر replace — انتقال سريع بلا انزلاق */}
      <Stack.Screen name="dashboard" options={{ animation: 'fade' }} />
      <Stack.Screen name="craftsman-profile" options={{ animation: 'fade' }} />
    </Stack>
  );
}
