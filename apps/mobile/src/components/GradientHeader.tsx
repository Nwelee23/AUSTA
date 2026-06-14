import { type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BRAND_GRADIENT, floatShadow } from '../lib/shadow';

interface GradientHeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  /** عنصر إجراء يظهر على اليسار (مثل أيقونة) */
  action?: ReactNode;
  /** محتوى عائم أسفل العنوان داخل الرأس (شريط بحث، أزرار...) */
  children?: ReactNode;
}

export function GradientHeader({ title, subtitle, showBack, action, children }: GradientHeaderProps) {
  const router = useRouter();

  return (
    <View style={floatShadow}>
      <StatusBar style="light" />
      <LinearGradient
        colors={[...BRAND_GRADIENT]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ borderBottomLeftRadius: 30, borderBottomRightRadius: 30, overflow: 'hidden' }}
      >
        {/* أشكال زخرفية خفيفة لإحساس زجاجي */}
        <View
          pointerEvents="none"
          style={{ position: 'absolute', top: -40, left: -30, width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255,255,255,0.08)' }}
        />
        <View
          pointerEvents="none"
          style={{ position: 'absolute', bottom: -30, right: 30, width: 110, height: 110, borderRadius: 55, backgroundColor: 'rgba(255,255,255,0.06)' }}
        />
        <SafeAreaView edges={['top']}>
          <View className="px-5 pb-5 pt-2">
            <View className="flex-row items-center gap-3">
              {showBack ? (
                <Pressable
                  onPress={() => router.back()}
                  className="h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/15 active:bg-white/25"
                >
                  <Text className="text-xl text-white">→</Text>
                </Pressable>
              ) : null}
              <View className="flex-1">
                <Text className="text-right text-2xl font-extrabold text-white">{title}</Text>
                {subtitle ? <Text className="mt-0.5 text-right text-sm text-white/85">{subtitle}</Text> : null}
              </View>
              {action ?? null}
            </View>
            {children}
          </View>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}
