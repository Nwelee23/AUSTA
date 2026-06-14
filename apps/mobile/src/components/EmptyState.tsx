import { Text, View } from 'react-native';

interface EmptyStateProps {
  icon: string;
  title: string;
  subtitle?: string;
}

/** حالة فارغة أنيقة للقوائم */
export function EmptyState({ icon, title, subtitle }: EmptyStateProps) {
  return (
    <View className="mt-16 items-center px-8">
      <View className="h-20 w-20 items-center justify-center rounded-full bg-primary-50">
        <Text className="text-4xl">{icon}</Text>
      </View>
      <Text className="mt-4 text-center text-base font-bold text-ink-700">{title}</Text>
      {subtitle ? <Text className="mt-1 text-center text-sm text-ink-400">{subtitle}</Text> : null}
    </View>
  );
}
