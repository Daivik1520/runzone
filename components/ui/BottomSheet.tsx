import { useCallback, useMemo } from 'react';
import { View, Text, Pressable, Dimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import { COLORS } from '@/lib/constants';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface BottomSheetProps {
  children: React.ReactNode;
  snapPoints?: number[];
  initialSnap?: number;
  onClose?: () => void;
  title?: string;
}

export function BottomSheet({
  children,
  snapPoints = [120, SCREEN_HEIGHT * 0.5, SCREEN_HEIGHT * 0.9],
  initialSnap = 0,
  onClose,
  title,
}: BottomSheetProps) {
  const translateY = useSharedValue(SCREEN_HEIGHT - snapPoints[initialSnap]);

  const snapTo = useCallback(
    (index: number) => {
      'worklet';
      translateY.value = withSpring(SCREEN_HEIGHT - snapPoints[index], {
        damping: 50,
        stiffness: 300,
      });
    },
    [snapPoints, translateY]
  );

  const gesture = Gesture.Pan()
    .onUpdate((event) => {
      translateY.value = Math.max(
        SCREEN_HEIGHT - snapPoints[snapPoints.length - 1],
        translateY.value + event.changeY
      );
    })
    .onEnd((event) => {
      // Snap to nearest point
      const currentPos = SCREEN_HEIGHT - translateY.value;
      let nearest = 0;
      let minDist = Infinity;
      for (let i = 0; i < snapPoints.length; i++) {
        const dist = Math.abs(snapPoints[i] - currentPos);
        if (dist < minDist) {
          minDist = dist;
          nearest = i;
        }
      }

      // Factor in velocity
      if (event.velocityY > 500 && nearest > 0) nearest--;
      if (event.velocityY < -500 && nearest < snapPoints.length - 1) nearest++;

      snapTo(nearest);
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        style={[
          {
            position: 'absolute',
            left: 0,
            right: 0,
            height: SCREEN_HEIGHT,
            backgroundColor: COLORS.surface,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -4 },
            shadowOpacity: 0.3,
            shadowRadius: 12,
            elevation: 12,
          },
          animatedStyle,
        ]}
      >
        {/* Handle */}
        <View style={{ alignItems: 'center', paddingTop: 8, paddingBottom: 4 }}>
          <View
            style={{
              width: 40,
              height: 4,
              borderRadius: 2,
              backgroundColor: COLORS.border,
            }}
          />
        </View>

        {title && (
          <View style={{ paddingHorizontal: 20, paddingVertical: 12 }}>
            <Text
              style={{
                color: COLORS.text,
                fontSize: 18,
                fontFamily: 'SpaceGrotesk_600SemiBold',
                fontWeight: '600',
              }}
            >
              {title}
            </Text>
          </View>
        )}

        <View style={{ flex: 1, paddingHorizontal: 20 }}>{children}</View>
      </Animated.View>
    </GestureDetector>
  );
}
