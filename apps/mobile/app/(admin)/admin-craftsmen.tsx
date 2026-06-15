import { useState } from 'react';
import { Alert, FlatList, Image, Pressable, Text, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { GradientHeader } from '../../src/components/GradientHeader';
import { Card } from '../../src/components/Card';
import { Avatar } from '../../src/components/Avatar';
import { Button } from '../../src/components/Button';
import { BottomNav } from '../../src/components/BottomNav';
import { EmptyState } from '../../src/components/EmptyState';
import { CardSkeleton } from '../../src/components/Skeleton';
import { RatingStars } from '../../src/components/RatingStars';
import { ImageViewer } from '../../src/components/ImageViewer';
import { FadeInUp } from '../../src/components/motion';
import { ADMIN_NAV_ITEMS } from '../../src/constants/nav';
import { getAllCraftsmen } from '../../src/api/admin';
import { approveCraftsman, suspendCraftsman } from '../../src/api/craftsmen';
import { API_URL } from '../../src/constants/config';

export default function AdminCraftsmenScreen() {
  const queryClient = useQueryClient();
  const [viewerImage, setViewerImage] = useState<string | null>(null);

  const {
    data: craftsmen,
    isLoading,
    isFetching,
    refetch,
  } = useQuery({ queryKey: ['admin-craftsmen'], queryFn: getAllCraftsmen });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-craftsmen'] });
    queryClient.invalidateQueries({ queryKey: ['admin-pending-craftsmen'] });
    queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
  };

  const approveMutation = useMutation({
    mutationFn: approveCraftsman,
    onSuccess: invalidate,
  });

  const suspendMutation = useMutation({
    mutationFn: suspendCraftsman,
    onSuccess: invalidate,
  });

  const confirmSuspend = (id: string, name: string) => {
    Alert.alert('تعليق التوثيق', `هل تريد تعليق توثيق "${name}"؟ سيختفي من نتائج البحث حتى تتم الموافقة عليه مجدداً.`, [
      { text: 'تراجع', style: 'cancel' },
      { text: 'تعليق', style: 'destructive', onPress: () => suspendMutation.mutate(id) },
    ]);
  };

  return (
    <View className="flex-1 bg-ink-50">
      <GradientHeader title="إدارة الحِرفيين" subtitle="عرض كل الحِرفيين وإدارة حالة التوثيق" />

      <FlatList
        data={craftsmen ?? []}
        keyExtractor={(item) => item.id}
        contentContainerClassName="gap-3 px-4 pb-28 pt-5"
        refreshing={isFetching}
        onRefresh={refetch}
        ListEmptyComponent={
          isLoading ? (
            <View className="gap-3">
              <CardSkeleton />
              <CardSkeleton />
            </View>
          ) : (
            <EmptyState icon="🛠️" title="لا يوجد حِرفيون مسجّلون" />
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
                  <View className="mt-1">
                    <RatingStars rating={Number(item.ratingAvg)} count={item.ratingCount} size={14} />
                  </View>
                </View>
                <View className={`rounded-full px-3 py-1 ${item.isApproved ? 'bg-green-100' : 'bg-amber-100'}`}>
                  <Text className={`text-xs font-bold ${item.isApproved ? 'text-green-700' : 'text-amber-700'}`}>
                    {item.isApproved ? 'موثّق ✓' : 'قيد المراجعة'}
                  </Text>
                </View>
              </View>

              {item.idCardUrl ? (
                <Pressable onPress={() => setViewerImage(`${API_URL}${item.idCardUrl}`)}>
                  <Image source={{ uri: `${API_URL}${item.idCardUrl}` }} className="h-16 w-24 rounded-xl bg-ink-100" />
                </Pressable>
              ) : (
                <Text className="text-right text-xs text-ink-400">لم يرفع الحِرفي صورة بطاقة الهوية</Text>
              )}

              {item.isApproved ? (
                <Button
                  title="⛔ تعليق التوثيق"
                  variant="outline"
                  onPress={() => confirmSuspend(item.id, item.user?.name ?? '')}
                  loading={suspendMutation.isPending && suspendMutation.variables === item.id}
                />
              ) : (
                <Button
                  title="موافقة وتوثيق ✓"
                  onPress={() => approveMutation.mutate(item.id)}
                  loading={approveMutation.isPending && approveMutation.variables === item.id}
                />
              )}
            </Card>
          </FadeInUp>
        )}
      />

      <BottomNav items={ADMIN_NAV_ITEMS} active="admin-craftsmen" />

      <ImageViewer
        visible={viewerImage !== null}
        images={viewerImage ? [viewerImage] : []}
        onClose={() => setViewerImage(null)}
      />
    </View>
  );
}
