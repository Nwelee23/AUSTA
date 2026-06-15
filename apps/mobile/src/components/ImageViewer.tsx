import { useState } from 'react';
import { Image, Modal, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';

interface ImageViewerProps {
  visible: boolean;
  images: string[];
  initialIndex?: number;
  onClose: () => void;
}

/** معاينة صور كاملة الشاشة (Lightbox) مع التنقل بين عدة صور */
export function ImageViewer({ visible, images, initialIndex = 0, onClose }: ImageViewerProps) {
  const { width, height } = useWindowDimensions();
  const [activeIndex, setActiveIndex] = useState(initialIndex);

  if (!visible || images.length === 0) return null;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 bg-black/95">
        <Pressable
          onPress={onClose}
          className="absolute right-4 top-4 z-10 h-10 w-10 items-center justify-center rounded-full bg-white/20"
        >
          <Text className="text-xl text-white">✕</Text>
        </Pressable>

        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          contentOffset={{ x: initialIndex * width, y: 0 }}
          onMomentumScrollEnd={(e) => {
            const index = Math.round(e.nativeEvent.contentOffset.x / width);
            setActiveIndex(index);
          }}
        >
          {images.map((uri) => (
            <View key={uri} style={{ width, height }} className="items-center justify-center">
              <Image source={{ uri }} style={{ width, height: height * 0.8 }} resizeMode="contain" />
            </View>
          ))}
        </ScrollView>

        {images.length > 1 ? (
          <View className="absolute bottom-8 w-full flex-row justify-center gap-2">
            {images.map((uri, i) => (
              <View key={uri} className={`h-2 w-2 rounded-full ${i === activeIndex ? 'bg-white' : 'bg-white/30'}`} />
            ))}
          </View>
        ) : null}
      </View>
    </Modal>
  );
}
