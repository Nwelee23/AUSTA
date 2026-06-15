import { type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { cardShadow } from '../lib/shadow';

interface CardProps {
  children: ReactNode;
  className?: string;
  onPress?: () => void;
}

/** بطاقة بيضاء بحواف ناعمة وظل خفيف — العنصر الأساسي للمحتوى */
export function Card({ children, className, onPress }: CardProps) {
  const cls = `rounded-3xl bg-surface p-4 ${className ?? ''}`;

  if (onPress) {
    return (
      <Pressable onPress={onPress} style={cardShadow} className={`${cls} active:opacity-90`}>
        {children}
      </Pressable>
    );
  }

  return (
    <View style={cardShadow} className={cls}>
      {children}
    </View>
  );
}
