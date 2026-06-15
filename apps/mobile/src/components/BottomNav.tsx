import { Pressable, Text, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { navShadow } from '../lib/shadow';

export interface BottomNavItem {
  key: string;
  label: string;
  icon: string;
  href: Href;
}

export function BottomNav({ items, active }: { items: BottomNavItem[]; active: string }) {
  const router = useRouter();

  return (
    <SafeAreaView edges={['bottom']} className="bg-surface" style={navShadow}>
      <View className="flex-row-reverse justify-around px-3 pb-1 pt-2">
        {items.map((item) => {
          const isActive = item.key === active;
          return (
            <Pressable
              key={item.key}
              onPress={() => router.replace(item.href)}
              className="flex-1 items-center gap-1"
            >
              <View
                className={`items-center justify-center rounded-2xl px-6 py-1.5 ${
                  isActive ? 'bg-primary-50' : ''
                }`}
              >
                <Text className="text-xl">{item.icon}</Text>
              </View>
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
