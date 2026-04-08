import { View, Text, FlatList, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useInfiniteQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useUserStore } from '@/store/userStore';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { COLORS } from '@/lib/constants';
import { formatDistance, formatDuration, formatPace } from '@/lib/geo';

const PAGE_SIZE = 20;

export default function RunHistoryScreen() {
  const insets = useSafeAreaInsets();
  const profile = useUserStore((s) => s.profile);

  const { data, isLoading, fetchNextPage, hasNextPage } = useInfiniteQuery({
    queryKey: ['run-history', profile?.id],
    queryFn: async ({ pageParam = 0 }) => {
      if (!profile) return [];
      const { data } = await supabase
        .from('runs')
        .select('*')
        .eq('user_id', profile.id)
        .eq('status', 'completed')
        .order('started_at', { ascending: false })
        .range(pageParam, pageParam + PAGE_SIZE - 1);
      return data ?? [];
    },
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.length < PAGE_SIZE) return undefined;
      return allPages.length * PAGE_SIZE;
    },
    initialPageParam: 0,
    enabled: !!profile,
  });

  const runs = data?.pages.flat() ?? [];

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
      {/* Header */}
      <View
        style={{
          paddingTop: insets.top + 8,
          paddingHorizontal: 16,
          paddingBottom: 12,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          borderBottomWidth: 1,
          borderBottomColor: COLORS.border,
        }}
      >
        <Pressable onPress={() => router.back()}>
          <ArrowLeft size={24} color={COLORS.text} />
        </Pressable>
        <Text style={{ color: COLORS.text, fontSize: 20, fontFamily: 'SpaceGrotesk_600SemiBold', fontWeight: '600' }}>
          Run History
        </Text>
      </View>

      <FlatList
        data={runs}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, gap: 8, paddingBottom: insets.bottom + 32 }}
        onEndReached={() => hasNextPage && fetchNextPage()}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={
          isLoading ? (
            <View style={{ gap: 8 }}>
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} width="100%" height={72} borderRadius={12} />
              ))}
            </View>
          ) : (
            <EmptyState
              icon="🏃"
              title="No runs yet"
              description="Complete your first run to start building your history."
              actionLabel="Start Running"
              onAction={() => router.push('/run/active')}
            />
          )
        }
        renderItem={({ item: run }) => (
          <Pressable onPress={() => router.push(`/run/summary/${run.id}`)}>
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
        )}
      />
    </View>
  );
}
