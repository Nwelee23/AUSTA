import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { GradientHeader } from '../../src/components/GradientHeader';
import { Card } from '../../src/components/Card';
import { Avatar } from '../../src/components/Avatar';
import { FadeInUp } from '../../src/components/motion';
import { getCategories } from '../../src/api/categories';

export default function PriceGuideScreen() {
  const { data: categories, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  });

  const items = (categories ?? []).filter((category) => category.priceGuide);

  return (
    <View className="flex-1 bg-ink-50">
      <GradientHeader title="دليل الأسعار" showBack subtitle="أسعار تقريبية لمساعدتك على التخطيط" />

      <ScrollView className="flex-1 px-4" contentContainerClassName="gap-3 pb-10 pt-5">
        <Card className="border border-amber-100 bg-amber-50">
          <Text className="text-right text-sm leading-6 text-amber-700">
            ⚠️ الأسعار أدناه تقريبية وتختلف حسب حجم العمل والمنطقة والمواد المستخدمة. السعر
            النهائي يُحدَّد بالتفاهم مع الحِرفي مباشرة.
          </Text>
        </Card>

        {isLoading ? (
          <ActivityIndicator className="mt-6" color="#dc2626" />
        ) : (
          items.map((category, index) => (
            <FadeInUp key={category.id} delay={Math.min(index, 8) * 50}>
              <Card>
                <View className="flex-row items-center gap-3">
                  <Avatar icon={category.icon ?? '🛠️'} size={48} />
                  <View className="flex-1 items-end">
                    <Text className="text-base font-bold text-ink-900">{category.nameAr}</Text>
                    <View className="mt-1 rounded-full bg-primary-50 px-3 py-1">
                      <Text className="text-sm font-bold text-primary-700">{category.priceGuide}</Text>
                    </View>
                  </View>
                </View>
              </Card>
            </FadeInUp>
          ))
        )}
      </ScrollView>
    </View>
  );
}
