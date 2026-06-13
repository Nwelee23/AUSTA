import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../src/components/Button';
import { UserRole } from '../../src/types';

export default function WelcomeScreen() {
  const router = useRouter();

  const goToPhone = (role: UserRole) => {
    router.push({ pathname: '/phone', params: { role } });
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 items-center justify-center px-6">
        <Text className="text-5xl font-extrabold text-primary-600">أُسطى</Text>
        <Text className="mt-3 text-center text-lg text-ink-600">
          منصة تربطك بأفضل الحِرفيين في النجف
        </Text>
        <Text className="mt-1 text-center text-base text-ink-400">
          سباك، كهربائي، نجار، وأكثر — بضغطة واحدة
        </Text>
      </View>

      <View className="gap-3 px-6 pb-10">
        <Button title="أبحث عن حِرفي" onPress={() => goToPhone(UserRole.CLIENT)} />
        <Button title="أنا حِرفي وأقدّم خدمة" variant="outline" onPress={() => goToPhone(UserRole.CRAFTSMAN)} />
      </View>
    </SafeAreaView>
  );
}
