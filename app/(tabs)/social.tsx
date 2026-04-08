import { useState } from 'react';
import { View, Text, ScrollView, Pressable, FlatList, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Plus } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useUserStore } from '@/store/userStore';
import { ActivityCard } from '@/components/social/ActivityCard';
import { ClubCard } from '@/components/social/ClubCard';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { Badge } from '@/components/ui/Badge';
import { COLORS } from '@/lib/constants';

type SocialTab = 'feed' | 'clubs' | 'takeovers';

export default function SocialScreen() {
  const insets = useSafeAreaInsets();
  const profile = useUserStore((s) => s.profile);
  const [activeTab, setActiveTab] = useState<SocialTab>('feed');

  const { data: activities, isLoading: activitiesLoading, refetch: refetchActivities } = useQuery({
    queryKey: ['activities'],
    queryFn: async () => {
      const { data } = await supabase
        .from('activities')
        .select('*, profiles:user_id(username, display_name, avatar_url)')
        .order('created_at', { ascending: false })
        .limit(20);
      return data ?? [];
    },
  });

  const { data: clubs, isLoading: clubsLoading } = useQuery({
    queryKey: ['clubs'],
    queryFn: async () => {
      const { data } = await supabase
        .from('clubs')
        .select('*')
        .order('total_km2', { ascending: false })
        .limit(20);
      return data ?? [];
    },
  });

  const { data: takeovers, isLoading: takeoversLoading } = useQuery({
    queryKey: ['takeovers', profile?.id],
    queryFn: async () => {
      if (!profile) return [];
      const { data } = await supabase
        .from('takeovers')
        .select('*')
        .or(`challenger_id.eq.${profile.id},defender_id.eq.${profile.id}`)
        .order('created_at', { ascending: false })
        .limit(20);
      return data ?? [];
    },
    enabled: !!profile,
  });

  const tabs: { key: SocialTab; label: string }[] = [
    { key: 'feed', label: 'Feed' },
    { key: 'clubs', label: 'Clubs' },
    { key: 'takeovers', label: 'Takeovers' },
  ];

  function timeAgo(dateStr: string): string {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  }

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <View style={{ paddingTop: insets.top + 16, paddingHorizontal: 16 }}>
        <Text
          style={{
            color: COLORS.text,
            fontSize: 28,
            fontFamily: 'SpaceGrotesk_700Bold',
            fontWeight: '700',
            marginBottom: 16,
          }}
        >
          Social
        </Text>

        {/* Tab bar */}
        <View style={{ flexDirection: 'row', gap: 4, backgroundColor: COLORS.surface, borderRadius: 12, padding: 4, marginBottom: 16 }}>
          {tabs.map((tab) => (
            <Pressable
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              style={{
                flex: 1,
                paddingVertical: 10,
                borderRadius: 8,
                backgroundColor: activeTab === tab.key ? COLORS.surfaceDynamic : 'transparent',
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  color: activeTab === tab.key ? COLORS.text : COLORS.textMuted,
                  fontSize: 14,
                  fontFamily: 'Inter_500Medium',
                  fontWeight: activeTab === tab.key ? '600' : '400',
                }}
              >
                {tab.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 100 }}
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={refetchActivities}
            tintColor={COLORS.primary}
          />
        }
      >
        {/* Feed tab */}
        {activeTab === 'feed' && (
          <View style={{ gap: 8 }}>
            {activitiesLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} width="100%" height={80} borderRadius={12} />
              ))
            ) : activities && activities.length > 0 ? (
              activities.map((activity: any) => (
                <ActivityCard
                  key={activity.id}
                  username={activity.profiles?.username ?? 'unknown'}
                  displayName={activity.profiles?.display_name ?? 'Unknown Runner'}
                  avatarUrl={activity.profiles?.avatar_url}
                  type={activity.type}
                  data={activity.data as any}
                  timeAgo={timeAgo(activity.created_at)}
                />
              ))
            ) : (
              <EmptyState
                icon="📡"
                title="No activity yet"
                description="Start running to see activity from you and nearby runners here."
              />
            )}
          </View>
        )}

        {/* Clubs tab */}
        {activeTab === 'clubs' && (
          <View style={{ gap: 12 }}>
            <Button
              title="Create Club"
              onPress={() => router.push('/club/create')}
              variant="secondary"
              fullWidth
              icon={<Plus size={18} color={COLORS.primary} />}
            />
            {clubsLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} width="100%" height={100} borderRadius={12} />
              ))
            ) : clubs && clubs.length > 0 ? (
              clubs.map((club) => (
                <ClubCard
                  key={club.id}
                  id={club.id}
                  name={club.name}
                  description={club.description}
                  avatarUrl={club.avatar_url}
                  color={club.color}
                  memberCount={club.member_count}
                  totalKm2={club.total_km2}
                  isPublic={club.is_public}
                  isMember={profile?.clubId === club.id}
                  onPress={() => router.push(`/club/${club.id}`)}
                />
              ))
            ) : (
              <EmptyState
                icon="🏛️"
                title="No clubs yet"
                description="Be the first to create a club and start claiming territory as a team!"
                actionLabel="Create Club"
                onAction={() => router.push('/club/create')}
              />
            )}
          </View>
        )}

        {/* Takeovers tab */}
        {activeTab === 'takeovers' && (
          <View style={{ gap: 8 }}>
            {takeoversLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} width="100%" height={80} borderRadius={12} />
              ))
            ) : takeovers && takeovers.length > 0 ? (
              takeovers.map((takeover) => (
                <Card key={takeover.id} variant="default" padding={14}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <View>
                      <Text style={{ color: COLORS.text, fontSize: 14, fontFamily: 'Inter_500Medium', fontWeight: '600' }}>
                        Territory Takeover
                      </Text>
                      <Text style={{ color: COLORS.textMuted, fontSize: 12, fontFamily: 'Inter_400Regular', marginTop: 2 }}>
                        {timeAgo(takeover.created_at)}
                      </Text>
                    </View>
                    <Badge
                      label={takeover.status.toUpperCase()}
                      color={
                        takeover.status === 'active' ? COLORS.warning :
                        takeover.status === 'completed' ? COLORS.success :
                        takeover.status === 'expired' ? COLORS.textFaint :
                        COLORS.primary
                      }
                    />
                  </View>
                </Card>
              ))
            ) : (
              <EmptyState
                icon="⚔️"
                title="No takeovers"
                description="Challenge other runners by tapping their zones on the map to start a head-to-head territory battle!"
              />
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
