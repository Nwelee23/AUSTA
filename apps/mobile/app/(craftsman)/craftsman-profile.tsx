import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { Button } from '../../src/components/Button';
import { TextField } from '../../src/components/TextField';
import { BottomNav } from '../../src/components/BottomNav';
import { CRAFTSMAN_NAV_ITEMS } from '../../src/constants/nav';
import { getCategories } from '../../src/api/categories';
import {
  createCraftsmanProfile,
  getMyCraftsmanProfile,
  updateCraftsmanProfile,
  uploadPortfolioImages,
} from '../../src/api/craftsmen';
import { useAuthStore } from '../../src/store/auth-store';
import { API_URL } from '../../src/constants/config';

const PHONE_REGEX = /^07[3-9]\d{8}$/;

export default function CraftsmanProfileScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const { data: profile, isLoading: loadingProfile } = useQuery({
    queryKey: ['my-craftsman-profile'],
    queryFn: getMyCraftsmanProfile,
    retry: false,
  });

  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: getCategories });

  const [categoryId, setCategoryId] = useState('');
  const [district, setDistrict] = useState('');
  const [bio, setBio] = useState('');
  const [priceRange, setPriceRange] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (profile) {
      setCategoryId(profile.categoryId);
      setDistrict(profile.district);
      setBio(profile.bio ?? '');
      setPriceRange(profile.priceRange ?? '');
      setWhatsapp(profile.whatsapp ?? '');
    }
  }, [profile]);

  const invalidateProfile = () => queryClient.invalidateQueries({ queryKey: ['my-craftsman-profile'] });

  const createMutation = useMutation({
    mutationFn: createCraftsmanProfile,
    onSuccess: invalidateProfile,
    onError: (err: any) => setError(err?.response?.data?.message ?? 'حدث خطأ، حاول مرة أخرى'),
  });

  const updateMutation = useMutation({
    mutationFn: updateCraftsmanProfile,
    onSuccess: () => {
      invalidateProfile();
      Alert.alert('تم الحفظ', 'تم تحديث ملفك بنجاح');
    },
    onError: (err: any) => setError(err?.response?.data?.message ?? 'حدث خطأ، حاول مرة أخرى'),
  });

  const uploadMutation = useMutation({
    mutationFn: uploadPortfolioImages,
    onSuccess: invalidateProfile,
    onError: (err: any) => Alert.alert('خطأ', err?.response?.data?.message ?? 'فشل رفع الصور'),
  });

  const handleSubmit = () => {
    if (!categoryId) {
      setError('اختر المهنة');
      return;
    }
    if (district.trim().length < 2) {
      setError('أدخل المنطقة');
      return;
    }
    if (whatsapp && !PHONE_REGEX.test(whatsapp)) {
      setError('رقم واتساب غير صحيح');
      return;
    }
    setError('');

    const input = {
      categoryId,
      district: district.trim(),
      bio: bio.trim() || undefined,
      priceRange: priceRange.trim() || undefined,
      whatsapp: whatsapp.trim() || undefined,
    };

    if (profile) updateMutation.mutate(input);
    else createMutation.mutate(input);
  };

  const handlePickImages = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('الإذن مطلوب', 'يجب السماح بالوصول إلى الصور لرفع أعمالك');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: 5,
      quality: 0.7,
    });

    if (!result.canceled && result.assets.length > 0) {
      uploadMutation.mutate(result.assets.map((asset) => asset.uri));
    }
  };

  const handleLogout = () => {
    Alert.alert('تسجيل الخروج', 'هل تريد تسجيل الخروج؟', [
      { text: 'تراجع', style: 'cancel' },
      {
        text: 'تسجيل الخروج',
        style: 'destructive',
        onPress: () => {
          logout();
          router.replace('/welcome');
        },
      },
    ]);
  };

  if (loadingProfile) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator color="#f97316" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-white">
      <Text className="px-5 py-3 text-lg font-bold text-ink-900">ملفي المهني</Text>

      <ScrollView className="flex-1 px-5" contentContainerClassName="gap-4 pb-6">
        <View className="items-center gap-1 rounded-2xl border border-ink-100 p-4">
          <Text className="text-lg font-bold text-ink-900">{user?.name}</Text>
          <Text className="text-ink-500">{user?.phone}</Text>
          {profile ? (
            <Text className={`mt-1 text-sm font-bold ${profile.isApproved ? 'text-green-600' : 'text-amber-600'}`}>
              {profile.isApproved ? 'ملف موثّق ✓' : 'قيد المراجعة من الإدارة'}
            </Text>
          ) : null}
        </View>

        <View>
          <Text className="mb-2 text-right text-sm font-medium text-ink-700">المهنة</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row-reverse">
            {categories?.map((category) => (
              <Pressable
                key={category.id}
                onPress={() => setCategoryId(category.id)}
                className={`ml-2 flex-row items-center gap-2 rounded-full border px-4 py-2 ${
                  categoryId === category.id ? 'border-primary-600 bg-primary-50' : 'border-ink-200'
                }`}
              >
                <Text>{category.icon}</Text>
                <Text className={categoryId === category.id ? 'font-bold text-primary-600' : 'text-ink-600'}>
                  {category.nameAr}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <TextField label="المنطقة" placeholder="مثال: الكوفة" value={district} onChangeText={setDistrict} />

        <TextField
          label="نبذة عنك (اختياري)"
          placeholder="مثال: سباك محترف بخبرة 10 سنوات"
          multiline
          numberOfLines={3}
          style={{ textAlignVertical: 'top', minHeight: 80 }}
          value={bio}
          onChangeText={setBio}
        />

        <TextField
          label="نطاق السعر (اختياري)"
          placeholder="مثال: 15,000–40,000 دينار"
          value={priceRange}
          onChangeText={setPriceRange}
        />

        <TextField
          label="رقم واتساب (اختياري)"
          placeholder="07xxxxxxxxx"
          keyboardType="phone-pad"
          maxLength={11}
          value={whatsapp}
          onChangeText={setWhatsapp}
        />

        {error ? <Text className="text-right text-sm text-red-500">{error}</Text> : null}

        <Button
          title={profile ? 'حفظ التغييرات' : 'إنشاء الملف المهني'}
          onPress={handleSubmit}
          loading={createMutation.isPending || updateMutation.isPending}
        />

        {profile ? (
          <View>
            <Text className="mb-2 text-right text-base font-bold text-ink-900">أعمالي السابقة</Text>
            <View className="flex-row-reverse flex-wrap gap-2">
              {profile.portfolioUrls?.map((url) => (
                <Image key={url} source={{ uri: `${API_URL}${url}` }} className="h-24 w-24 rounded-xl bg-ink-100" />
              ))}
              <Pressable
                onPress={handlePickImages}
                className="h-24 w-24 items-center justify-center rounded-xl border border-dashed border-ink-300"
              >
                {uploadMutation.isPending ? (
                  <ActivityIndicator color="#f97316" />
                ) : (
                  <Text className="text-3xl text-ink-400">+</Text>
                )}
              </Pressable>
            </View>
          </View>
        ) : null}

        <Button title="تسجيل الخروج" variant="outline" onPress={handleLogout} />
      </ScrollView>

      <BottomNav items={CRAFTSMAN_NAV_ITEMS} active="profile" />
    </SafeAreaView>
  );
}
