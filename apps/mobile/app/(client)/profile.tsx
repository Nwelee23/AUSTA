import { Alert, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../src/components/Button';
import { BottomNav } from '../../src/components/BottomNav';
import { CLIENT_NAV_ITEMS } from '../../src/constants/nav';
import { useAuthStore } from '../../src/store/auth-store';

export default function ClientProfileScreen() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = () => {
    Alert.alert('تسجيل الخروج', 'هل تريد تسجيل الخروج؟', [
      { text: 'تراجع', style: 'cancel' },
      {
        text: 'تسجيل الخروج',
        style: 'destructive',
        onPress: () => {
          logout();
          router.replace('/welcome');
        },
      },
    ]);
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-white">
      <Text className="px-5 py-3 text-lg font-bold text-ink-900">حسابي</Text>

      <View className="flex-1 px-5">
        <View className="items-center gap-2 rounded-2xl border border-ink-100 p-6">
          <View className="h-16 w-16 items-center justify-center rounded-full bg-primary-50">
            <Text className="text-2xl font-bold text-primary-600">{user?.name?.charAt(0)}</Text>
          </View>
          <Text className="text-lg font-bold text-ink-900">{user?.name}</Text>
          <Text className="text-ink-500">{user?.phone}</Text>
          <Text className="text-sm text-ink-400">عميل</Text>
        </View>

        <View className="mt-6">
          <Button title="تسجيل الخروج" variant="outline" onPress={handleLogout} />
        </View>
      </View>

      <BottomNav items={CLIENT_NAV_ITEMS} active="profile" />
    </SafeAreaView>
  );
}
