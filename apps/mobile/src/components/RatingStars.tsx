import { Text, View } from 'react-native';

interface RatingStarsProps {
  rating: number;
  count?: number;
  size?: number;
}

export function RatingStars({ rating, count, size = 14 }: RatingStarsProps) {
  const rounded = Math.round(rating);

  return (
    <View className="flex-row items-center gap-1">
      <View className="flex-row-reverse">
        {[1, 2, 3, 4, 5].map((i) => (
          <Text key={i} style={{ fontSize: size, color: i <= rounded ? '#f59e0b' : '#e2e8f0' }}>
            ★
          </Text>
        ))}
      </View>
      <Text className="text-xs text-ink-500">
        {rating.toFixed(1)}
        {count !== undefined ? ` (${count})` : ''}
      </Text>
    </View>
  );
}
