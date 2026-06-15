import { Alert, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '../../src/components/Button';
import { BottomNav } from '../../src/components/BottomNav';
import { GradientHeader } from '../../src/components/GradientHeader';
import { Card } from '../../src/components/Card';
import { Avatar } from '../../src/components/Avatar';
import { ThemeToggle } from '../../src/components/ThemeToggle';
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
    <View className="flex-1 bg-ink-50">
      <GradientHeader title="حسابي" />

      <View className="flex-1 px-4 pt-5">
        <Card className="items-center gap-2 py-6">
          <Avatar label={user?.name?.charAt(0) ?? '؟'} size={72} />
          <Text className="mt-1 text-lg font-bold text-ink-900">{user?.name}</Text>
          <Text className="text-ink-500">{user?.email ?? user?.phone}</Text>
          <View className="rounded-full bg-primary-50 px-3 py-1">
            <Text className="text-xs font-bold text-primary-700">عميل</Text>
          </View>
        </Card>

        <View className="mt-4">
          <ThemeToggle />
        </View>

        <View className="mt-4">
          <Button title="تسجيل الخروج" variant="outline" onPress={handleLogout} />
        </View>
      </View>

      <BottomNav items={CLIENT_NAV_ITEMS} active="profile" />
    </View>
  );
}
