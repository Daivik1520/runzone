import { View, Text, ScrollView, Pressable, FlatList } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Settings, ChevronRight } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useUserStore } from '@/store/userStore';
import { Avatar } from '@/components/ui/Avatar';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { COLORS } from '@/lib/constants';
import { formatDistance, formatDuration, formatPace } from '@/lib/geo';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const profile = useUserStore((s) => s.profile);

  const { data: badges } = useQuery({
    queryKey: ['user-badges', profile?.id],
    queryFn: async () => {
      if (!profile) return [];
      const { data } = await supabase
        .from('user_badges')
        .select('*, badges:badge_id(*)')
        .eq('user_id', profile.id)
        .order('earned_at', { ascending: false });
      return data ?? [];
    },
    enabled: !!profile,
  });

  const { data: recentRuns, isLoading: runsLoading } = useQuery({
    queryKey: ['profile-runs', profile?.id],
    queryFn: async () => {
      if (!profile) return [];
      const { data } = await supabase
        .from('runs')
        .select('*')
        .eq('user_id', profile.id)
        .eq('status', 'completed')
        .order('started_at', { ascending: false })
        .limit(10);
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
        {/* Header with settings */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <Text
            style={{ color: COLORS.text, fontSize: 28, fontFamily: 'SpaceGrotesk_700Bold', fontWeight: '700' }}
          >
            Profile
          </Text>
          <Pressable
            onPress={() => router.push('/settings')}
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              backgroundColor: COLORS.surface,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Settings size={20} color={COLORS.text} />
          </Pressable>
        </View>

        {/* Profile card */}
        <Animated.View entering={FadeInUp.duration(400)}>
          <Card variant="elevated" padding={20} style={{ alignItems: 'center', marginBottom: 24 }}>
            <Avatar
              uri={profile?.avatarUrl}
              name={profile?.displayName ?? '?'}
              size={80}
              borderColor={profile?.zoneColor}
            />
            <Text
              style={{
                color: COLORS.text,
                fontSize: 22,
                fontFamily: 'SpaceGrotesk_700Bold',
                fontWeight: '700',
                marginTop: 12,
              }}
            >
              {profile?.displayName}
            </Text>
            <Text
              style={{ color: COLORS.textMuted, fontSize: 14, fontFamily: 'Inter_400Regular', marginTop: 2 }}
            >
              @{profile?.username}
            </Text>
            {profile?.bio && (
              <Text
                style={{
                  color: COLORS.textMuted,
                  fontSize: 14,
                  fontFamily: 'Inter_400Regular',
                  textAlign: 'center',
                  marginTop: 8,
                  maxWidth: 280,
                }}
              >
                {profile.bio}
              </Text>
            )}
          </Card>
        </Animated.View>

        {/* Stats bar */}
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 24 }}>
          {[
            { label: 'Territory', value: `${(profile?.totalKm2 ?? 0).toFixed(2)}`, unit: 'km²' },
            { label: 'Runs', value: `${profile?.totalRuns ?? 0}`, unit: '' },
            { label: 'Distance', value: `${((profile?.totalDistanceM ?? 0) / 1000).toFixed(0)}`, unit: 'km' },
            { label: 'Streak', value: `${profile?.streakDays ?? 0}`, unit: '🔥' },
          ].map((stat) => (
            <Card key={stat.label} variant="default" padding={12} style={{ flex: 1, alignItems: 'center' }}>
              <Text style={{ color: COLORS.text, fontSize: 18, fontFamily: 'SpaceMono_400Regular', fontWeight: '700' }}>
                {stat.value}
              </Text>
              <Text style={{ color: COLORS.textMuted, fontSize: 10, fontFamily: 'Inter_400Regular', marginTop: 2 }}>
                {stat.unit} {stat.label}
              </Text>
            </Card>
          ))}
        </View>

        {/* Achievement shelf */}
        <View style={{ marginBottom: 24 }}>
          <Text
            style={{ color: COLORS.text, fontSize: 18, fontFamily: 'SpaceGrotesk_600SemiBold', fontWeight: '600', marginBottom: 12 }}
          >
            Achievements
          </Text>
          {badges && badges.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                {badges.map((ub: any) => (
                  <Card key={ub.id} variant="default" padding={12} style={{ alignItems: 'center', width: 80 }}>
                    <Text style={{ fontSize: 28 }}>{ub.badges?.icon}</Text>
                    <Text
                      style={{
                        color: COLORS.text,
                        fontSize: 11,
                        fontFamily: 'Inter_500Medium',
                        textAlign: 'center',
                        marginTop: 4,
                      }}
                      numberOfLines={2}
                    >
                      {ub.badges?.name}
                    </Text>
                  </Card>
                ))}
              </View>
            </ScrollView>
          ) : (
            <Card variant="default" padding={20} style={{ alignItems: 'center' }}>
              <Text style={{ fontSize: 32, marginBottom: 8 }}>🏅</Text>
              <Text style={{ color: COLORS.textMuted, fontSize: 14, fontFamily: 'Inter_400Regular', textAlign: 'center' }}>
                Complete runs to earn badges and achievements
              </Text>
            </Card>
          )}
        </View>

        {/* Run history */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <Text style={{ color: COLORS.text, fontSize: 18, fontFamily: 'SpaceGrotesk_600SemiBold', fontWeight: '600' }}>
            Run History
          </Text>
          <Pressable onPress={() => router.push('/run/history')}>
            <Text style={{ color: COLORS.primary, fontSize: 14, fontFamily: 'Inter_500Medium' }}>
              See All
            </Text>
          </Pressable>
        </View>

        {runsLoading ? (
          <View style={{ gap: 8 }}>
            <Skeleton width="100%" height={72} borderRadius={12} />
            <Skeleton width="100%" height={72} borderRadius={12} />
          </View>
        ) : recentRuns && recentRuns.length > 0 ? (
          <View style={{ gap: 8 }}>
            {recentRuns.map((run) => (
              <Pressable key={run.id} onPress={() => router.push(`/run/summary/${run.id}`)}>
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
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Text style={{ color: COLORS.primary, fontSize: 13, fontFamily: 'SpaceMono_400Regular' }}>
                        {run.zone_count} zones
                      </Text>
                      <ChevronRight size={16} color={COLORS.textFaint} />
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
            description="Your run history will appear here after your first run."
          />
        )}
      </ScrollView>
    </View>
  );
}
