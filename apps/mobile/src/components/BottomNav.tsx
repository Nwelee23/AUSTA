import { Pressable, Text, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

export interface BottomNavItem {
  key: string;
  label: string;
  icon: string;
  href: Href;
}

export function BottomNav({ items, active }: { items: BottomNavItem[]; active: string }) {
  const router = useRouter();

  return (
    <SafeAreaView edges={['bottom']} className="border-t border-ink-100 bg-white">
      <View className="flex-row-reverse justify-around py-2">
        {items.map((item) => {
          const isActive = item.key === active;
          return (
            <Pressable
              key={item.key}
              onPress={() => router.replace(item.href)}
              className="flex-1 items-center gap-1 py-1"
            >
              <Text className="text-xl">{item.icon}</Text>
              <Text className={`text-xs ${isActive ? 'font-bold text-primary-600' : 'text-ink-400'}`}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}
