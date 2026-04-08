import { useState, useRef } from 'react';
import { View, Text, FlatList, Dimensions, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { useUserStore } from '@/store/userStore';
import { Button } from '@/components/ui/Button';
import { COLORS, ZONE_COLORS } from '@/lib/constants';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface OnboardingStep {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
}

const steps: OnboardingStep[] = [
  {
    id: 'welcome',
    title: 'Run. Claim. Conquer.',
    subtitle: 'RUNZONE turns every run into a territory battle. Run through the real world to claim zones on the global map.',
    emoji: '🏃',
  },
  {
    id: 'how',
    title: 'How It Works',
    subtitle: 'Your GPS route creates hex zones on the map. Other runners can steal your zones by running through them. Hold the most territory to climb the leaderboard.',
    emoji: '🗺️',
  },
  {
    id: 'color',
    title: 'Choose Your Color',
    subtitle: 'Pick the color that represents your territory on the global map.',
    emoji: '🎨',
  },
  {
    id: 'permissions',
    title: 'Almost Ready',
    subtitle: 'We need a few permissions to track your runs and keep you updated.',
    emoji: '🔔',
  },
];

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const flatListRef = useRef<FlatList>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState(ZONE_COLORS[4].hex); // teal default
  const updateProfile = useUserStore((s) => s.updateProfile);

  const goNext = () => {
    if (currentIndex < steps.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePermissions = async () => {
    await Location.requestForegroundPermissionsAsync();
    await Location.requestBackgroundPermissionsAsync();
    await Notifications.requestPermissionsAsync();
  };

  const handleComplete = async () => {
    await handlePermissions();
    await updateProfile({ zoneColor: selectedColor, onboarded: true });
  };

  const renderStep = ({ item, index }: { item: OnboardingStep; index: number }) => (
    <View
      style={{
        width: SCREEN_WIDTH,
        paddingHorizontal: 32,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <Text style={{ fontSize: 80, marginBottom: 24 }}>{item.emoji}</Text>
      <Text
        style={{
          color: COLORS.text,
          fontSize: 28,
          fontFamily: 'SpaceGrotesk_700Bold',
          fontWeight: '700',
          textAlign: 'center',
          marginBottom: 16,
        }}
      >
        {item.title}
      </Text>
      <Text
        style={{
          color: COLORS.textMuted,
          fontSize: 16,
          fontFamily: 'Inter_400Regular',
          textAlign: 'center',
          lineHeight: 24,
          maxWidth: 320,
        }}
      >
        {item.subtitle}
      </Text>

      {/* Color picker on step 3 */}
      {item.id === 'color' && (
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 16,
            marginTop: 32,
          }}
        >
          {ZONE_COLORS.map((c) => (
            <Pressable
              key={c.hex}
              onPress={() => setSelectedColor(c.hex)}
              style={{
                width: 56,
                height: 56,
                borderRadius: 28,
                backgroundColor: c.hex,
                borderWidth: selectedColor === c.hex ? 3 : 0,
                borderColor: '#FFFFFF',
                opacity: selectedColor === c.hex ? 1 : 0.5,
              }}
            />
          ))}
        </View>
      )}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg, paddingTop: insets.top }}>
      <FlatList
        ref={flatListRef}
        data={steps}
        renderItem={renderStep}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEnabled={false}
        keyExtractor={(item) => item.id}
        onMomentumScrollEnd={(e) => {
          const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
          setCurrentIndex(index);
        }}
      />

      {/* Progress dots */}
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 24 }}>
        {steps.map((_, i) => (
          <View
            key={i}
            style={{
              width: i === currentIndex ? 24 : 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: i === currentIndex ? COLORS.primary : COLORS.border,
            }}
          />
        ))}
      </View>

      {/* Action button */}
      <View style={{ paddingHorizontal: 24, paddingBottom: insets.bottom + 16 }}>
        {currentIndex === steps.length - 1 ? (
          <Button title="Let's Go!" onPress={handleComplete} fullWidth size="lg" />
        ) : (
          <Button title="Continue" onPress={goNext} fullWidth size="lg" />
        )}
      </View>
    </View>
  );
}
