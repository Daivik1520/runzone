import { useState, useMemo } from 'react';
import { View, Text, ScrollView, Pressable, FlatList } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { COLORS, TRAINING_PLANS } from '@/lib/constants';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

interface WorkoutDay {
  day: string;
  date: number;
  type?: 'easy' | 'tempo' | 'interval' | 'long' | 'rest';
  distance?: string;
  isToday: boolean;
}

function getWeekDays(): WorkoutDay[] {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((dayOfWeek + 6) % 7));

  return DAYS.map((day, i) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    const isToday = date.toDateString() === today.toDateString();

    const types: WorkoutDay['type'][] = ['easy', 'rest', 'interval', 'easy', 'rest', 'tempo', 'long'];
    const distances = ['5km', '-', '6km', '5km', '-', '8km', '12km'];

    return {
      day,
      date: date.getDate(),
      type: types[i],
      distance: distances[i],
      isToday,
    };
  });
}

const workoutColors: Record<string, string> = {
  easy: COLORS.success,
  tempo: COLORS.warning,
  interval: COLORS.error,
  long: COLORS.primary,
  rest: COLORS.textFaint,
};

export default function TrainTab() {
  const insets = useSafeAreaInsets();
  const weekDays = useMemo(() => getWeekDays(), []);
  const [activePlan, setActivePlan] = useState<string | null>(null);

  const todayWorkout = weekDays.find((d) => d.isToday);

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 100,
          paddingHorizontal: 16,
        }}
      >
        <Text
          style={{
            color: COLORS.text,
            fontSize: 28,
            fontFamily: 'SpaceGrotesk_700Bold',
            fontWeight: '700',
            marginBottom: 24,
          }}
        >
          Training
        </Text>

        {/* Weekly Calendar */}
        <Animated.View entering={FadeInUp.duration(300)}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 24 }}>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {weekDays.map((d) => (
                <View
                  key={d.day}
                  style={{
                    width: 56,
                    paddingVertical: 12,
                    borderRadius: 16,
                    backgroundColor: d.isToday ? COLORS.primary : COLORS.surface,
                    alignItems: 'center',
                    gap: 4,
                    borderWidth: d.isToday ? 0 : 1,
                    borderColor: COLORS.border,
                  }}
                >
                  <Text
                    style={{
                      color: d.isToday ? COLORS.bg : COLORS.textMuted,
                      fontSize: 11,
                      fontFamily: 'Inter_500Medium',
                    }}
                  >
                    {d.day}
                  </Text>
                  <Text
                    style={{
                      color: d.isToday ? COLORS.bg : COLORS.text,
                      fontSize: 18,
                      fontFamily: 'SpaceGrotesk_600SemiBold',
                      fontWeight: '600',
                    }}
                  >
                    {d.date}
                  </Text>
                  <View
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: 3,
                      backgroundColor: d.type ? workoutColors[d.type] : 'transparent',
                    }}
                  />
                </View>
              ))}
            </View>
          </ScrollView>
        </Animated.View>

        {/* Today's Workout */}
        {todayWorkout && todayWorkout.type !== 'rest' && (
          <Animated.View entering={FadeInUp.duration(300).delay(100)}>
            <Card variant="elevated" padding={20} style={{ marginBottom: 24 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <Text style={{ color: COLORS.text, fontSize: 18, fontFamily: 'SpaceGrotesk_600SemiBold', fontWeight: '600' }}>
                  Today's Workout
                </Text>
                <Badge label={todayWorkout.type?.toUpperCase() ?? ''} color={workoutColors[todayWorkout.type ?? 'easy']} />
              </View>
              <Text style={{ color: COLORS.textMuted, fontSize: 14, fontFamily: 'Inter_400Regular', marginBottom: 16 }}>
                {todayWorkout.type === 'easy' && 'Easy recovery run at a comfortable pace'}
                {todayWorkout.type === 'tempo' && 'Sustained tempo effort at threshold pace'}
                {todayWorkout.type === 'interval' && '6x 400m intervals with 200m recovery'}
                {todayWorkout.type === 'long' && 'Long steady run to build endurance'}
              </Text>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ color: COLORS.primary, fontSize: 24, fontFamily: 'SpaceMono_400Regular', fontWeight: '700' }}>
                  {todayWorkout.distance}
                </Text>
                <Button title="Start Workout" onPress={() => {}} size="md" />
              </View>
            </Card>
          </Animated.View>
        )}

        {todayWorkout?.type === 'rest' && (
          <Animated.View entering={FadeInUp.duration(300).delay(100)}>
            <Card variant="default" padding={20} style={{ marginBottom: 24, alignItems: 'center' }}>
              <Text style={{ fontSize: 48, marginBottom: 8 }}>😌</Text>
              <Text style={{ color: COLORS.text, fontSize: 18, fontFamily: 'SpaceGrotesk_600SemiBold', fontWeight: '600' }}>
                Rest Day
              </Text>
              <Text style={{ color: COLORS.textMuted, fontSize: 14, fontFamily: 'Inter_400Regular', textAlign: 'center', marginTop: 4 }}>
                Recovery is part of the process. Stretch, hydrate, and come back stronger.
              </Text>
            </Card>
          </Animated.View>
        )}

        {/* Active Plan Banner */}
        {activePlan && (
          <Card variant="outlined" padding={16} style={{ marginBottom: 24, borderColor: COLORS.primary }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <ProgressRing progress={0.375} size={60} strokeWidth={5} label="W3" sublabel="of 8" />
              <View style={{ flex: 1 }}>
                <Text style={{ color: COLORS.text, fontSize: 16, fontFamily: 'SpaceGrotesk_600SemiBold', fontWeight: '600' }}>
                  10K Intermediate
                </Text>
                <Text style={{ color: COLORS.textMuted, fontSize: 13, fontFamily: 'Inter_400Regular' }}>
                  Week 3 of 8 · 4 runs this week
                </Text>
              </View>
            </View>
          </Card>
        )}

        {/* Training Plans */}
        <Text
          style={{
            color: COLORS.text,
            fontSize: 18,
            fontFamily: 'SpaceGrotesk_600SemiBold',
            fontWeight: '600',
            marginBottom: 12,
          }}
        >
          Training Plans
        </Text>
        <View style={{ gap: 12 }}>
          {TRAINING_PLANS.map((plan, index) => (
            <Animated.View key={plan.id} entering={FadeInUp.duration(300).delay(200 + index * 80)}>
              <Pressable onPress={() => setActivePlan(plan.id)}>
                <Card variant="default" padding={16}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <Text style={{ fontSize: 32 }}>{plan.emoji}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: COLORS.text, fontSize: 16, fontFamily: 'SpaceGrotesk_600SemiBold', fontWeight: '600' }}>
                        {plan.name}
                      </Text>
                      <Text style={{ color: COLORS.textMuted, fontSize: 13, fontFamily: 'Inter_400Regular' }}>
                        {plan.weeks > 0 ? `${plan.weeks} weeks` : 'Ongoing'} · {plan.level}
                      </Text>
                    </View>
                    <Badge
                      label={activePlan === plan.id ? 'Active' : 'Start'}
                      color={activePlan === plan.id ? COLORS.success : COLORS.textMuted}
                    />
                  </View>
                </Card>
              </Pressable>
            </Animated.View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
