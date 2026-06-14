import { Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface AvatarProps {
  /** حرف أول من الاسم */
  label?: string;
  /** رمز تعبيري (للفئات) */
  icon?: string;
  size?: number;
}

/** صورة رمزية دائرية بتدرّج الهوية */
export function Avatar({ label, icon, size = 56 }: AvatarProps) {
  return (
    <LinearGradient
      colors={['#ef4444', '#991b1b']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center' }}
    >
      <Text style={{ fontSize: size * 0.42 }} className="font-extrabold text-white">
        {icon ?? label ?? '؟'}
      </Text>
    </LinearGradient>
  );
}
