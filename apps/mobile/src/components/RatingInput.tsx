import { Pressable, View } from 'react-native';
import { Text } from 'react-native';

interface RatingInputProps {
  value: number;
  onChange: (value: number) => void;
  size?: number;
}

export function RatingInput({ value, onChange, size = 32 }: RatingInputProps) {
  return (
    <View className="flex-row-reverse gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <Pressable key={i} onPress={() => onChange(i)}>
          <Text style={{ fontSize: size, color: i <= value ? '#f59e0b' : '#e2e8f0' }}>★</Text>
        </Pressable>
      ))}
    </View>
  );
}
