import { Text, TextInput, View, type TextInputProps } from 'react-native';

interface GlassTextFieldProps extends TextInputProps {
  label?: string;
  error?: string;
  className?: string;
}

export function GlassTextField({ label, error, className, ...props }: GlassTextFieldProps) {
  return (
    <View className="w-full">
      {label ? <Text className="mb-1.5 text-right text-sm font-medium text-white/90">{label}</Text> : null}
      <TextInput
        textAlign="right"
        placeholderTextColor="rgba(255,255,255,0.55)"
        className={`w-full rounded-xl border bg-white/10 px-4 py-3.5 text-base text-white ${
          error ? 'border-red-200' : 'border-white/30'
        } ${className ?? ''}`}
        {...props}
      />
      {error ? <Text className="mt-1 text-right text-xs text-red-100">{error}</Text> : null}
    </View>
  );
}
