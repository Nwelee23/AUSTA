import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing } from 'react-native';

/** ظهور تدريجي مع انزلاق لأعلى — مع تأخير اختياري للظهور المتتابع */
export function FadeInUp({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const v = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(v, {
      toValue: 1,
      duration: 450,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [v, delay]);

  return (
    <Animated.View
      className={className}
      style={{
        opacity: v,
        transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
      }}
    >
      {children}
    </Animated.View>
  );
}

/** نبض مستمر لطيف — لإبراز زرّ مهم */
export function PulseView({ children, className }: { children: ReactNode; className?: string }) {
  const v = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ]),
    ).start();
  }, [v]);

  return (
    <Animated.View
      className={className}
      style={{ transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] }) }] }}
    >
      {children}
    </Animated.View>
  );
}
