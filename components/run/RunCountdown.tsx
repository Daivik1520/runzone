import { useEffect, useState } from 'react';
import { View, Text, Dimensions, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { COLORS } from '@/lib/constants';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface RunCountdownProps {
  onComplete: () => void;
}

export function RunCountdown({ onComplete }: RunCountdownProps) {
  const [count, setCount] = useState(3);
  const scale = useSharedValue(0.5);
  const opacity = useSharedValue(1);

  useEffect(() => {
    scale.value = withSpring(1.2, { damping: 8, stiffness: 200 });

    const timer = setInterval(() => {
      setCount((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setTimeout(onComplete, 300);
          return 0;
        }
        scale.value = withSequence(
          withTiming(0.5, { duration: 100 }),
          withSpring(1.2, { damping: 8, stiffness: 200 })
        );
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [onComplete, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <View
      style={{
        ...StyleSheet.absoluteFillObject,
        backgroundColor: COLORS.bg + 'E0',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
      }}
    >
      <Animated.View style={animatedStyle}>
        <Text
          style={{
            color: COLORS.primary,
            fontSize: 120,
            fontFamily: 'SpaceGrotesk_700Bold',
            fontWeight: '700',
            textAlign: 'center',
          }}
        >
          {count === 0 ? 'GO!' : count}
        </Text>
      </Animated.View>
    </View>
  );
}
