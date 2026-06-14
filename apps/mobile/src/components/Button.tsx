import { ActivityIndicator, Pressable, Text, type PressableProps } from 'react-native';
import { floatShadow } from '../lib/shadow';

type Variant = 'primary' | 'outline' | 'ghost' | 'light' | 'glass';

interface ButtonProps extends Omit<PressableProps, 'children'> {
  title: string;
  variant?: Variant;
  loading?: boolean;
}

const containerStyles: Record<Variant, string> = {
  primary: 'bg-primary-600 active:bg-primary-700',
  outline: 'border border-primary-600 bg-transparent active:bg-primary-50',
  ghost: 'bg-transparent active:bg-ink-100',
  light: 'bg-white active:bg-white/90',
  glass: 'border border-white/40 bg-white/15 active:bg-white/25',
};

const textStyles: Record<Variant, string> = {
  primary: 'text-white',
  outline: 'text-primary-600',
  ghost: 'text-ink-700',
  light: 'text-primary-700',
  glass: 'text-white',
};

const loadingColors: Record<Variant, string> = {
  primary: '#fff',
  outline: '#dc2626',
  ghost: '#dc2626',
  light: '#b91c1c',
  glass: '#fff',
};

export function Button({
  title,
  variant = 'primary',
  loading,
  disabled,
  className,
  ...props
}: ButtonProps & { className?: string }) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      disabled={isDisabled}
      style={variant === 'primary' && !isDisabled ? floatShadow : undefined}
      className={`flex-row items-center justify-center rounded-2xl px-4 py-4 ${containerStyles[variant]} ${isDisabled ? 'opacity-50' : ''} ${className ?? ''}`}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={loadingColors[variant]} />
      ) : (
        <Text className={`text-base font-bold ${textStyles[variant]}`}>{title}</Text>
      )}
    </Pressable>
  );
}
