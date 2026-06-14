import { type ReactNode } from 'react';
import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';

export function AuthGradientBackground({ children }: { children: ReactNode }) {
  return (
    <View className="flex-1 overflow-hidden bg-red-900">
      <StatusBar style="light" />
      <LinearGradient
        colors={['#450a0a', '#b91c1c', '#ef4444']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
      />

      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: -90,
          left: -70,
          width: 240,
          height: 240,
          borderRadius: 120,
          backgroundColor: 'rgba(255,255,255,0.07)',
        }}
      />
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: '35%',
          right: -100,
          width: 200,
          height: 200,
          borderRadius: 100,
          backgroundColor: 'rgba(255,255,255,0.05)',
        }}
      />
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          bottom: -110,
          left: '20%',
          width: 280,
          height: 280,
          borderRadius: 140,
          backgroundColor: 'rgba(0,0,0,0.12)',
        }}
      />

      {children}
    </View>
  );
}
