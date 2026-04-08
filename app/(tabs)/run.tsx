import { View, Text, ScrollView, FlatList, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Play, Clock, MapPin, Flame } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useUserStore } from '@/store/userStore';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { COLORS } from '@/lib/constants';
import { formatDistance, formatDuration, formatPace } from '@/lib/geo';

export default function RunTab() {
  const insets = useSafeAreaInsets();
  const profile = useUserStore((s) => s.profile);

  const { data: recentRuns, isLoading } = useQuery({
    queryKey: ['recent-runs', profile?.id],
    queryFn: async () => {
      if (!profile) return [];
      const { data } = await supabase
        .from('runs')
        .select('*')
        .eq('user_id', profile.id)
        .eq('status', 'completed')
        .order('started_at', { ascending: false })
        .limit(5);
      return data ?? [];
    },
    enabled: !!profile,
  });

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 100,
          paddingHorizontal: 16,
        }}
      >
        {/* Header */}
        <Text
          style={{
            color: COLORS.text,
            fontSize: 28,
            fontFamily: 'SpaceGrotesk_700Bold',
            fontWeight: '700',
            marginBottom: 24,
          }}
        >
          Run
        </Text>

        {/* Start Run Card */}
        <Animated.View entering={FadeInUp.duration(400)}>
          <Card variant="elevated" padding={24}>
            <View style={{ alignItems: 'center', gap: 16 }}>
              <View
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 40,
                  backgroundColor: COLORS.primaryDimmed,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Play size={36} color={COLORS.primary} fill={COLORS.primary} />
              </View>
              <Text
                style={{
                  color: COLORS.text,
                  fontSize: 20,
                  fontFamily: 'SpaceGrotesk_600SemiBold',
                  fontWeight: '600',
                }}
              >
                Ready to claim territory?
              </Text>
              <Text
                style={{
                  color: COLORS.textMuted,
                  fontSize: 14,
                  fontFamily: 'Inter_400Regular',
                  textAlign: 'center',
                }}
              >
                Start a GPS run to draw zones on the map and expand your empire.
              </Text>
              <Button
                title="Start Run"
                onPress={() => router.push('/run/active')}
                size="lg"
                fullWidth
              />
            </View>
          </Card>
        </Animated.View>

        {/* Quick stats */}
        <View style={{ flexDirection: 'row', gap: 12, marginTop: 24 }}>
          {[
            { icon: <MapPin size={18} color={COLORS.primary} />, label: 'Territory', value: `${(profile?.totalKm2 ?? 0).toFixed(2)} km²` },
            { icon: <Flame size={18} color={COLORS.error} />, label: 'Streak', value: `${profile?.streakDays ?? 0} days` },
            { icon: <Clock size={18} color={COLORS.warning} />, label: 'Runs', value: `${profile?.totalRuns ?? 0}` },
          ].map((stat) => (
            <Card key={stat.label} variant="default" padding={14} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
              {stat.icon}
              <Text style={{ color: COLORS.text, fontSize: 16, fontFamily: 'SpaceMono_400Regular', fontWeight: '700' }}>
                {stat.value}
              </Text>
              <Text style={{ color: COLORS.textMuted, fontSize: 11, fontFamily: 'Inter_400Regular' }}>
                {stat.label}
              </Text>
            </Card>
          ))}
        </View>

        {/* Recent runs */}
        <View style={{ marginTop: 24 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <Text style={{ color: COLORS.text, fontSize: 18, fontFamily: 'SpaceGrotesk_600SemiBold', fontWeight: '600' }}>
              Recent Runs
            </Text>
            <Pressable onPress={() => router.push('/run/history')}>
              <Text style={{ color: COLORS.primary, fontSize: 14, fontFamily: 'Inter_500Medium' }}>
                See All
              </Text>
            </Pressable>
          </View>

          {isLoading ? (
            <View style={{ gap: 8 }}>
              <Skeleton width="100%" height={72} borderRadius={12} />
              <Skeleton width="100%" height={72} borderRadius={12} />
              <Skeleton width="100%" height={72} borderRadius={12} />
            </View>
          ) : recentRuns && recentRuns.length > 0 ? (
            <View style={{ gap: 8 }}>
              {recentRuns.map((run) => (
                <Pressable
                  key={run.id}
                  onPress={() => router.push(`/run/summary/${run.id}`)}
                >
                  <Card variant="default" padding={14}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <View>
                        <Text style={{ color: COLORS.text, fontSize: 16, fontFamily: 'SpaceMono_400Regular', fontWeight: '700' }}>
                          {formatDistance(run.distance_m)}
                        </Text>
                        <Text style={{ color: COLORS.textMuted, fontSize: 12, fontFamily: 'Inter_400Regular', marginTop: 2 }}>
                          {formatDuration(run.duration_s)} · {formatPace(run.avg_pace_s_km ?? 0)}
                        </Text>
                      </View>
                      <View style={{ alignItems: 'flex-end' }}>
                        <Text style={{ color: COLORS.primary, fontSize: 14, fontFamily: 'SpaceMono_400Regular' }}>
                          {run.zone_count} zones
                        </Text>
                        <Text style={{ color: COLORS.textFaint, fontSize: 11, fontFamily: 'Inter_400Regular', marginTop: 2 }}>
                          {new Date(run.started_at).toLocaleDateString()}
                        </Text>
                      </View>
                    </View>
                  </Card>
                </Pressable>
              ))}
            </View>
          ) : (
            <EmptyState
              icon="🏃"
              title="No runs yet"
              description="Start your first run to claim territory and see your stats here."
              actionLabel="Start Running"
              onAction={() => router.push('/run/active')}
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
}
