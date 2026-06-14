import { Text, View } from 'react-native';
import type { Craftsman } from '../types';

interface Badge {
  icon: string;
  label: string;
  bg: string;
  text: string;
}

/** شارات إنجاز مشتقّة من بيانات الحِرفي الفعلية (توثيق، تقييم، حجم العمل) */
export function getCraftsmanBadges(craftsman: Pick<Craftsman, 'isApproved' | 'ratingAvg' | 'ratingCount'>): Badge[] {
  const badges: Badge[] = [];
  const rating = Number(craftsman.ratingAvg);
  const count = craftsman.ratingCount;

  if (craftsman.isApproved) {
    badges.push({ icon: '✅', label: 'موثّق', bg: 'bg-green-100', text: 'text-green-700' });
  }
  if (rating >= 4.5 && count >= 3) {
    badges.push({ icon: '⭐', label: 'حِرفي مميّز', bg: 'bg-amber-100', text: 'text-amber-700' });
  }
  if (count >= 50) {
    badges.push({ icon: '💯', label: '+50 خدمة', bg: 'bg-blue-100', text: 'text-blue-700' });
  } else if (count >= 10) {
    badges.push({ icon: '🔥', label: 'نشِط', bg: 'bg-primary-100', text: 'text-primary-700' });
  }

  return badges;
}

export function CraftsmanBadges({
  craftsman,
  className,
}: {
  craftsman: Pick<Craftsman, 'isApproved' | 'ratingAvg' | 'ratingCount'>;
  className?: string;
}) {
  const badges = getCraftsmanBadges(craftsman);
  if (badges.length === 0) return null;

  return (
    <View className={`flex-row-reverse flex-wrap gap-2 ${className ?? ''}`}>
      {badges.map((b) => (
        <View key={b.label} className={`flex-row items-center gap-1 rounded-full px-2.5 py-1 ${b.bg}`}>
          <Text className="text-xs">{b.icon}</Text>
          <Text className={`text-xs font-bold ${b.text}`}>{b.label}</Text>
        </View>
      ))}
    </View>
  );
}
