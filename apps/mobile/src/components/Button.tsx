import { ActivityIndicator, Pressable, Text, type PressableProps } from 'react-native';

type Variant = 'primary' | 'outline' | 'ghost';

interface ButtonProps extends Omit<PressableProps, 'children'> {
  title: string;
  variant?: Variant;
  loading?: boolean;
}

const containerStyles: Record<Variant, string> = {
  primary: 'bg-primary-600 active:bg-primary-700',
  outline: 'border border-primary-600 bg-transparent active:bg-primary-50',
  ghost: 'bg-transparent active:bg-ink-100',
};

const textStyles: Record<Variant, string> = {
  primary: 'text-white',
  outline: 'text-primary-600',
  ghost: 'text-ink-700',
};

export function Button({ title, variant = 'primary', loading, disabled, className, ...props }: ButtonProps & { className?: string }) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      disabled={isDisabled}
      className={`flex-row items-center justify-center rounded-xl px-4 py-3.5 ${containerStyles[variant]} ${isDisabled ? 'opacity-50' : ''} ${className ?? ''}`}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? '#fff' : '#ea580c'} />
      ) : (
        <Text className={`text-base font-bold ${textStyles[variant]}`}>{title}</Text>
      )}
    </Pressable>
  );
}
