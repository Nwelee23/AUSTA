import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { Button } from '../../src/components/Button';
import { TextField } from '../../src/components/TextField';
import { BottomNav } from '../../src/components/BottomNav';
import { GradientHeader } from '../../src/components/GradientHeader';
import { Card } from '../../src/components/Card';
import { Avatar } from '../../src/components/Avatar';
import { ThemeToggle } from '../../src/components/ThemeToggle';
import { ImageViewer } from '../../src/components/ImageViewer';
import { CRAFTSMAN_NAV_ITEMS } from '../../src/constants/nav';
import { getCategories } from '../../src/api/categories';
import {
  createCraftsmanProfile,
  getMyCraftsmanProfile,
  updateCraftsmanProfile,
  uploadIdCard,
  uploadPortfolioImages,
} from '../../src/api/craftsmen';
import { useAuthStore } from '../../src/store/auth-store';
import { API_URL } from '../../src/constants/config';

const PHONE_REGEX = /^07\d{9}$/;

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
  const [customSpecialty, setCustomSpecialty] = useState('');
  const [error, setError] = useState('');
  const [viewer, setViewer] = useState<{ images: string[]; index: number } | null>(null);

  const selectedCategory = categories?.find((category) => category.id === categoryId);
  const isOtherCategory = selectedCategory?.nameAr === 'أخرى';

  useEffect(() => {
    if (profile) {
      setCategoryId(profile.categoryId);
      setDistrict(profile.district);
      setBio(profile.bio ?? '');
      setPriceRange(profile.priceRange ?? '');
      setWhatsapp(profile.whatsapp ?? '');
      setCustomSpecialty(profile.customSpecialty ?? '');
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

  const idCardMutation = useMutation({
    mutationFn: uploadIdCard,
    onSuccess: invalidateProfile,
    onError: (err: any) => Alert.alert('خطأ', err?.response?.data?.message ?? 'فشل رفع صورة البطاقة'),
  });

  const availabilityMutation = useMutation({
    mutationFn: updateCraftsmanProfile,
    onSuccess: invalidateProfile,
    onError: (err: any) => Alert.alert('خطأ', err?.response?.data?.message ?? 'حدث خطأ، حاول مرة أخرى'),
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
    if (isOtherCategory && customSpecialty.trim().length < 2) {
      setError('اكتب اختصاصك أو طبيعة عملك');
      return;
    }
    setError('');

    const input = {
      categoryId,
      district: district.trim(),
      bio: bio.trim() || undefined,
      priceRange: priceRange.trim() || undefined,
      whatsapp: whatsapp.trim() || undefined,
      customSpecialty: isOtherCategory ? customSpecialty.trim() : undefined,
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

  const handlePickIdCard = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('الإذن مطلوب', 'يجب السماح بالوصول إلى الصور لرفع بطاقتك');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: false,
      quality: 0.7,
    });

    if (!result.canceled && result.assets.length > 0) {
      idCardMutation.mutate(result.assets[0].uri);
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
      <View className="flex-1 items-center justify-center bg-ink-50">
        <ActivityIndicator color="#dc2626" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-ink-50">
      <GradientHeader title="ملفي المهني" />

      <ScrollView className="flex-1 px-4" contentContainerClassName="gap-4 pb-28 pt-5">
        <Card className="items-center gap-1 py-5">
          <Avatar label={user?.name?.charAt(0) ?? '؟'} size={64} />
          <Text className="mt-1 text-lg font-bold text-ink-900">{user?.name}</Text>
          <Text className="text-ink-500">{user?.email ?? user?.phone}</Text>
          {profile ? (
            <View className={`mt-1 rounded-full px-3 py-1 ${profile.isApproved ? 'bg-green-100' : 'bg-amber-100'}`}>
              <Text className={`text-xs font-bold ${profile.isApproved ? 'text-green-700' : 'text-amber-700'}`}>
                {profile.isApproved ? 'ملف موثّق ✓' : 'قيد المراجعة من الإدارة'}
              </Text>
            </View>
          ) : null}
          {profile ? (
            <View className="mt-3 w-full flex-row items-center justify-between border-t border-ink-100 pt-3">
              <Switch
                value={profile.isAvailable}
                onValueChange={(value) => availabilityMutation.mutate({ isAvailable: value })}
                trackColor={{ true: '#dc2626', false: '#cbd5e1' }}
              />
              <Text className="text-sm font-semibold text-ink-700">🟢 متاح الآن لاستقبال طلبات جديدة</Text>
            </View>
          ) : null}
        </Card>

        {profile ? (
          <Card className="gap-3">
            <Text className="text-right text-sm font-semibold text-ink-700">🪪 بطاقة الهوية الوطنية</Text>
            <Text className="text-right text-xs text-ink-500">
              رفع صورة بطاقتك الوطنية يسرّع توثيق ملفك ويزيد ثقة العملاء
            </Text>
            {profile.idCardUrl ? (
              <View className="flex-row items-center gap-3">
                <Pressable onPress={() => setViewer({ images: [`${API_URL}${profile.idCardUrl}`], index: 0 })}>
                  <Image source={{ uri: `${API_URL}${profile.idCardUrl}` }} className="h-16 w-24 rounded-xl bg-ink-100" />
                </Pressable>
                <View className="flex-1 items-end gap-1.5">
                  <Text className="text-xs font-bold text-green-600">✅ تم رفع البطاقة</Text>
                  {profile.idCardNameMatch === false ? (
                    <Text className="text-right text-xs font-bold text-amber-600">
                      ⚠️ الاسم غير مطابق - الطلب قيد المراجعة اليدوية
                    </Text>
                  ) : profile.idCardNameMatch === true ? (
                    <Text className="text-right text-xs font-bold text-green-600">✅ الاسم مطابق - تم التوثيق</Text>
                  ) : null}
                </View>
              </View>
            ) : null}
            <View className="gap-2">
              <Button title="📷 مسح البطاقة بالكاميرا" onPress={() => router.push('/id-card-scanner')} />
              <Pressable
                onPress={handlePickIdCard}
                disabled={idCardMutation.isPending}
                className="flex-row items-center justify-center gap-2 rounded-2xl border border-dashed border-ink-300 bg-ink-50 py-3"
              >
                {idCardMutation.isPending ? (
                  <ActivityIndicator color="#dc2626" />
                ) : (
                  <Text className="font-semibold text-ink-600">
                    {profile.idCardUrl ? '🖼️ اختيار صورة أخرى من المعرض' : '📤 رفع صورة من المعرض'}
                  </Text>
                )}
              </Pressable>
            </View>
          </Card>
        ) : null}

        <Card className="gap-4">
          <View>
            <Text className="mb-2 text-right text-sm font-semibold text-ink-700">المهنة</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row-reverse">
              {categories?.map((category) => {
                const selected = categoryId === category.id;
                return (
                  <Pressable
                    key={category.id}
                    onPress={() => setCategoryId(category.id)}
                    className={`ml-2 flex-row items-center gap-2 rounded-full border px-4 py-2 ${
                      selected ? 'border-primary-600 bg-primary-50' : 'border-ink-200 bg-surface'
                    }`}
                  >
                    <Text>{category.icon}</Text>
                    <Text className={selected ? 'font-bold text-primary-700' : 'text-ink-600'}>{category.nameAr}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {isOtherCategory ? (
            <TextField
              label="ما هو اختصاصك أو عملك؟"
              placeholder="مثال: تركيب وصيانة الطاقة الشمسية"
              value={customSpecialty}
              onChangeText={setCustomSpecialty}
            />
          ) : null}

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
        </Card>

        {profile ? (
          <Card>
            <Text className="mb-2 text-right text-base font-bold text-ink-900">أعمالي السابقة</Text>
            <View className="flex-row-reverse flex-wrap gap-2">
              {profile.portfolioUrls?.map((url, index) => (
                <Pressable
                  key={url}
                  onPress={() =>
                    setViewer({
                      images: profile.portfolioUrls!.map((u) => `${API_URL}${u}`),
                      index,
                    })
                  }
                >
                  <Image source={{ uri: `${API_URL}${url}` }} className="h-24 w-24 rounded-2xl bg-ink-100" />
                </Pressable>
              ))}
              <Pressable
                onPress={handlePickImages}
                className="h-24 w-24 items-center justify-center rounded-2xl border border-dashed border-ink-300 bg-ink-50"
              >
                {uploadMutation.isPending ? (
                  <ActivityIndicator color="#dc2626" />
                ) : (
                  <Text className="text-3xl text-ink-400">+</Text>
                )}
              </Pressable>
            </View>
          </Card>
        ) : null}

        <ThemeToggle />

        <Button title="تسجيل الخروج" variant="outline" onPress={handleLogout} />
      </ScrollView>

      <BottomNav items={CRAFTSMAN_NAV_ITEMS} active="profile" />

      <ImageViewer
        visible={viewer !== null}
        images={viewer?.images ?? []}
        initialIndex={viewer?.index ?? 0}
        onClose={() => setViewer(null)}
      />
    </View>
  );
}
