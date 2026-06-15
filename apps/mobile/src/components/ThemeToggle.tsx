import { Switch, Text, View } from 'react-native';
import { useThemeStore } from '../store/theme-store';
import { Card } from './Card';

/** بطاقة تبديل الوضع الليلي */
export function ThemeToggle() {
  const scheme = useThemeStore((s) => s.scheme);
  const toggle = useThemeStore((s) => s.toggle);
  const isDark = scheme === 'dark';

  return (
    <Card>
      <View className="flex-row items-center justify-between">
        <Switch
          value={isDark}
          onValueChange={toggle}
          trackColor={{ true: '#dc2626', false: '#cbd5e1' }}
          thumbColor="#ffffff"
        />
        <View className="flex-row items-center gap-2">
          <Text className="text-base font-bold text-ink-900">الوضع الليلي</Text>
          <Text className="text-lg">{isDark ? '🌙' : '☀️'}</Text>
        </View>
      </View>
    </Card>
  );
}
