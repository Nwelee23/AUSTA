import { Text, View } from 'react-native';

export function InfoRow({
  icon,
  label,
  value,
  danger,
}: {
  icon?: string;
  label: string;
  value: string;
  danger?: boolean;
}) {
  return (
    <View className="flex-row-reverse items-center gap-3">
      <View className="h-9 w-9 items-center justify-center rounded-full bg-ink-50">
        <Text className="text-base">{icon ?? '•'}</Text>
      </View>
      <View className="flex-1 items-end">
        <Text className="text-right text-xs text-ink-400">{label}</Text>
        <Text className={`text-right ${danger ? 'font-bold text-red-600' : 'text-ink-800'}`}>{value}</Text>
      </View>
    </View>
  );
}
