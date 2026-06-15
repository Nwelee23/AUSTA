import { useState } from 'react';
import { FlatList, Image, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '../../src/components/Button';
import { GradientHeader } from '../../src/components/GradientHeader';
import { Card } from '../../src/components/Card';
import { Avatar } from '../../src/components/Avatar';
import { EmptyState } from '../../src/components/EmptyState';
import { CardSkeleton } from '../../src/components/Skeleton';
import { ImageViewer } from '../../src/components/ImageViewer';
import { BottomNav } from '../../src/components/BottomNav';
import { FadeInUp } from '../../src/components/motion';
import { ADMIN_NAV_ITEMS } from '../../src/constants/nav';
import { getAdminStats, getPendingCraftsmen } from '../../src/api/admin';
import { approveCraftsman } from '../../src/api/craftsmen';
import { useAuthStore } from '../../src/store/auth-store';
import { API_URL } from '../../src/constants/config';

export default function AdminDashboardScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const logout = useAuthStore((state) => state.logout);
  const [viewerImage, setViewerImage] = useState<string | null>(null);

  const { data: stats } = useQuery({ queryKey: ['admin-stats'], queryFn: getAdminStats });

  const {
    data: pending,
    isLoading,
    isFetching,
    refetch,
  } = useQuery({ queryKey: ['admin-pending-craftsmen'], queryFn: getPendingCraftsmen });

  const approveMutation = useMutation({
    mutationFn: approveCraftsman,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-pending-craftsmen'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
    },
  });

  const statCards = [
    { key: 'totalUsers', label: 'المستخدمون', icon: '👥', value: stats?.totalUsers },
    { key: 'totalCraftsmen', label: 'حِرفيون موثّقون', icon: '✅', value: stats?.totalCraftsmen },
    { key: 'pendingCraftsmen', label: 'بانتظار التوثيق', icon: '⏳', value: stats?.pendingCraftsmen },
    { key: 'totalBookings', label: 'إجمالي الطلبات', icon: '🧾', value: stats?.totalBookings },
  ];

  return (
    <View className="flex-1 bg-ink-50">
      <GradientHeader
        title="لوحة الإدارة"
        subtitle="مراجعة وتوثيق الحِرفيين الجدد"
        action={
          <Pressable
            onPress={() => {
              logout();
              router.replace('/welcome');
            }}
            className="h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/15 active:bg-white/25"
          >
            <Text className="text-lg text-white">🚪</Text>
          </Pressable>
        }
      />

      <FlatList
        data={pending ?? []}
        keyExtractor={(item) => item.id}
        contentContainerClassName="gap-3 px-4 pb-28 pt-5"
        refreshing={isFetching}
        onRefresh={refetch}
        ListHeaderComponent={
          <View className="mb-3 flex-row flex-wrap justify-between gap-y-3">
            {statCards.map((stat) => (
              <Card key={stat.key} className="w-[48%] items-center gap-1 py-4">
                <Text className="text-2xl">{stat.icon}</Text>
                <Text className="text-xl font-extrabold text-ink-900">{stat.value ?? '—'}</Text>
                <Text className="text-xs text-ink-500">{stat.label}</Text>
              </Card>
            ))}
            <Text className="mt-2 w-full text-right text-base font-bold text-ink-900">
              حِرفيون بانتظار التوثيق
            </Text>
          </View>
        }
        ListEmptyComponent={
          isLoading ? (
            <View className="gap-3">
              <CardSkeleton />
              <CardSkeleton />
            </View>
          ) : (
            <EmptyState icon="✅" title="لا يوجد حِرفيون بانتظار التوثيق" subtitle="جميع الملفات مُراجَعة حالياً" />
          )
        }
        renderItem={({ item, index }) => (
          <FadeInUp delay={Math.min(index, 6) * 60}>
            <Card className="gap-3">
              <View className="flex-row items-center gap-3">
                <Avatar icon={item.category.icon ?? '🛠️'} size={48} />
                <View className="flex-1 items-end">
                  <Text className="text-base font-bold text-ink-900">{item.user?.name}</Text>
                  <Text className="text-sm text-ink-500">
                    {item.category.nameAr === 'أخرى' && item.customSpecialty
                      ? item.customSpecialty
                      : item.category.nameAr}{' '}
                    • {item.district}
                  </Text>
                </View>
              </View>

              {item.idCardUrl ? (
                <View className="flex-row items-center gap-3">
                  <Pressable onPress={() => setViewerImage(`${API_URL}${item.idCardUrl}`)}>
                    <Image source={{ uri: `${API_URL}${item.idCardUrl}` }} className="h-16 w-24 rounded-xl bg-ink-100" />
                  </Pressable>
                  <View className="flex-1 items-end gap-1">
                    {item.idCardNameMatch === false ? (
                      <Text className="text-right text-xs font-bold text-amber-600">
                        ⚠️ الاسم في البطاقة غير مطابق لاسم الحساب
                      </Text>
                    ) : item.idCardNameMatch === true ? (
                      <Text className="text-right text-xs font-bold text-green-600">✅ الاسم مطابق</Text>
                    ) : (
                      <Text className="text-right text-xs text-ink-400">لم تتم مطابقة الاسم تلقائياً</Text>
                    )}
                  </View>
                </View>
              ) : (
                <Text className="text-right text-xs text-ink-400">لم يرفع الحِرفي صورة بطاقة الهوية</Text>
              )}

              <Button
                title="موافقة وتوثيق ✓"
                onPress={() => approveMutation.mutate(item.id)}
                loading={approveMutation.isPending && approveMutation.variables === item.id}
              />
            </Card>
          </FadeInUp>
        )}
      />

      <BottomNav items={ADMIN_NAV_ITEMS} active="admin-dashboard" />

      <ImageViewer
        visible={viewerImage !== null}
        images={viewerImage ? [viewerImage] : []}
        onClose={() => setViewerImage(null)}
      />
    </View>
  );
}
