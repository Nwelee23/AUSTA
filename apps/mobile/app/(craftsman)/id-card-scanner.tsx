import { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { GradientHeader } from '../../src/components/GradientHeader';
import { Button } from '../../src/components/Button';
import { uploadIdCard } from '../../src/api/craftsmen';

export default function IdCardScannerScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  const uploadMutation = useMutation({
    mutationFn: uploadIdCard,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['my-craftsman-profile'] });
      Alert.alert(
        data.nameMatch === false ? 'تنبيه' : 'تم',
        data.message,
        [{ text: 'حسناً', onPress: () => router.back() }],
      );
    },
    onError: (err: any) => {
      Alert.alert('خطأ', err?.response?.data?.message ?? 'فشل رفع صورة البطاقة');
    },
  });

  const handleCapture = async () => {
    if (!cameraRef.current) return;
    const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
    if (photo) setPhotoUri(photo.uri);
  };

  if (!permission) {
    return (
      <View className="flex-1 items-center justify-center bg-ink-50">
        <ActivityIndicator color="#dc2626" />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View className="flex-1 bg-ink-50">
        <GradientHeader title="مسح البطاقة الوطنية" showBack />
        <View className="flex-1 items-center justify-center gap-4 px-8">
          <Text className="text-center text-base text-ink-600">
            نحتاج إذن الوصول إلى الكاميرا لمسح بطاقتك الوطنية
          </Text>
          <Button title="السماح بالوصول للكاميرا" onPress={requestPermission} />
        </View>
      </View>
    );
  }

  if (photoUri) {
    return (
      <View className="flex-1 bg-ink-50">
        <GradientHeader title="مراجعة الصورة" showBack subtitle="تأكد من وضوح البيانات قبل الرفع" />
        <View className="flex-1 justify-center gap-5 p-5">
          <Image source={{ uri: photoUri }} className="aspect-[1.586] w-full rounded-2xl bg-ink-100" resizeMode="cover" />
          <View className="gap-3">
            <Button title="✅ تأكيد ورفع" loading={uploadMutation.isPending} onPress={() => uploadMutation.mutate(photoUri)} />
            <Button
              title="إعادة المحاولة"
              variant="outline"
              disabled={uploadMutation.isPending}
              onPress={() => setPhotoUri(null)}
            />
          </View>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-black">
      <GradientHeader title="مسح البطاقة الوطنية" showBack subtitle="ضع البطاقة داخل الإطار بشكل واضح" />
      <CameraView ref={cameraRef} style={{ flex: 1 }} facing="back">
        <View className="flex-1 items-center justify-center px-6">
          <View className="aspect-[1.586] w-full rounded-2xl border-4 border-white/85" />
          <Text className="mt-4 text-center text-sm font-semibold text-white">
            ضع البطاقة الوطنية داخل الإطار
          </Text>
        </View>
        <View className="items-center pb-12">
          <Pressable
            onPress={handleCapture}
            className="h-16 w-16 items-center justify-center rounded-full border-4 border-white bg-white/30 active:bg-white/40"
          >
            <View className="h-12 w-12 rounded-full bg-white" />
          </Pressable>
        </View>
      </CameraView>
    </View>
  );
}
