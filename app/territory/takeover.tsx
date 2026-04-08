import { useState, useEffect } from 'react';
import { View, Text } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { EmptyState } from '@/components/ui/EmptyState';
import { COLORS } from '@/lib/constants';

export default function TakeoverScreen() {
  const insets = useSafeAreaInsets();
  const [timeLeft, setTimeLeft] = useState(30 * 60); // 30 min

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg, paddingTop: insets.top + 16, paddingHorizontal: 16 }}>
      <Text
        style={{
          color: COLORS.text,
          fontSize: 28,
          fontFamily: 'SpaceGrotesk_700Bold',
          fontWeight: '700',
          marginBottom: 24,
          textAlign: 'center',
        }}
      >
        Territory Takeover
      </Text>

      <Animated.View entering={FadeInUp.duration(400)}>
        <Card variant="elevated" padding={24} style={{ alignItems: 'center' }}>
          <ProgressRing
            progress={timeLeft / (30 * 60)}
            size={140}
            strokeWidth={8}
            color={timeLeft < 300 ? COLORS.error : COLORS.warning}
            label={`${minutes}:${seconds.toString().padStart(2, '0')}`}
            sublabel="remaining"
          />

          <View style={{ flexDirection: 'row', justifyContent: 'space-around', width: '100%', marginTop: 32 }}>
            <View style={{ alignItems: 'center', gap: 8 }}>
              <Avatar name="You" size={48} borderColor={COLORS.primary} />
              <Text style={{ color: COLORS.text, fontSize: 14, fontFamily: 'Inter_500Medium', fontWeight: '600' }}>
                You
              </Text>
              <Text style={{ color: COLORS.primary, fontSize: 24, fontFamily: 'SpaceMono_400Regular', fontWeight: '700' }}>
                0
              </Text>
              <Text style={{ color: COLORS.textMuted, fontSize: 11, fontFamily: 'Inter_400Regular' }}>cells</Text>
            </View>

            <View style={{ alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: COLORS.textFaint, fontSize: 24, fontFamily: 'SpaceGrotesk_700Bold' }}>VS</Text>
            </View>

            <View style={{ alignItems: 'center', gap: 8 }}>
              <Avatar name="Defender" size={48} borderColor={COLORS.error} />
              <Text style={{ color: COLORS.text, fontSize: 14, fontFamily: 'Inter_500Medium', fontWeight: '600' }}>
                Defender
              </Text>
              <Text style={{ color: COLORS.error, fontSize: 24, fontFamily: 'SpaceMono_400Regular', fontWeight: '700' }}>
                0
              </Text>
              <Text style={{ color: COLORS.textMuted, fontSize: 11, fontFamily: 'Inter_400Regular' }}>cells</Text>
            </View>
          </View>
        </Card>
      </Animated.View>

      <View style={{ marginTop: 16 }}>
        <Card variant="default" padding={16}>
          <Text style={{ color: COLORS.textMuted, fontSize: 14, fontFamily: 'Inter_400Regular', textAlign: 'center', lineHeight: 22 }}>
            Both runners must run through the contested zone within the time limit. Whoever covers more cells wins ownership!
          </Text>
        </Card>
      </View>

      <View style={{ marginTop: 'auto', paddingBottom: insets.bottom + 16, gap: 12 }}>
        <Button title="Start Running" onPress={() => router.push('/run/active')} fullWidth size="lg" />
        <Button title="Forfeit" onPress={() => router.back()} variant="ghost" fullWidth />
      </View>
    </View>
  );
}
