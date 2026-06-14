import { type ReactNode } from 'react';
import { View, type ViewProps } from 'react-native';
import { BlurView } from 'expo-blur';

interface GlassCardProps extends ViewProps {
  className?: string;
  children: ReactNode;
}

export function GlassCard({ children, className, ...props }: GlassCardProps) {
  return (
    <View className="overflow-hidden rounded-3xl border border-white/25" {...props}>
      <BlurView
        intensity={40}
        tint="light"
        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
      />
      <View className={`gap-3 bg-white/10 p-5 ${className ?? ''}`}>{children}</View>
    </View>
  );
}
