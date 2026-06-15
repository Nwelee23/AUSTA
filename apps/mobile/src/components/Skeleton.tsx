import { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';
import { cardShadow } from '../lib/shadow';

/** كتلة رمادية نابضة تُستخدم بدل دوّارة التحميل */
export function Skeleton({ className }: { className?: string }) {
  const pulse = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.4, duration: 800, useNativeDriver: true }),
      ]),
    ).start();
  }, [pulse]);

  return <Animated.View style={{ opacity: pulse }} className={`rounded-xl bg-ink-200 ${className ?? ''}`} />;
}

/** هيكل بطاقة حِرفي/طلب */
export function CardSkeleton() {
  return (
    <View style={cardShadow} className="rounded-3xl bg-surface p-4">
      <View className="flex-row items-center justify-between">
        <Skeleton className="h-6 w-20 rounded-full" />
        <View className="flex-row items-center gap-2">
          <View className="items-end gap-1.5">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-20" />
          </View>
          <Skeleton className="h-11 w-11 rounded-full" />
        </View>
      </View>
      <Skeleton className="mt-3 h-3 w-full" />
      <Skeleton className="mt-2 h-3 w-2/3 self-end" />
    </View>
  );
}

/** قائمة هياكل */
export function SkeletonList({ count = 5 }: { count?: number }) {
  return (
    <View className="gap-3 px-4 pt-5">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </View>
  );
}
