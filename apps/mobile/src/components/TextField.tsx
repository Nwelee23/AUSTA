import { Text, TextInput, View, type TextInputProps } from 'react-native';

interface TextFieldProps extends TextInputProps {
  label?: string;
  error?: string;
}

export function TextField({ label, error, className, ...props }: TextFieldProps & { className?: string }) {
  return (
    <View className="w-full">
      {label ? <Text className="mb-1.5 text-right text-sm font-semibold text-ink-700">{label}</Text> : null}
      <TextInput
        textAlign="right"
        placeholderTextColor="#94a3b8"
        className={`w-full rounded-2xl border bg-ink-50 px-4 py-3.5 text-base text-ink-900 ${
          error ? 'border-red-400 bg-red-50' : 'border-ink-100'
        } ${className ?? ''}`}
        {...props}
      />
      {error ? <Text className="mt-1 text-right text-xs text-red-500">{error}</Text> : null}
    </View>
  );
}
