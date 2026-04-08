import { View, Text } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { supabase } from '@/lib/supabase';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { COLORS } from '@/lib/constants';

export default function ZoneDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();

  const { data: zone, isLoading } = useQuery({
    queryKey: ['zone', id],
    queryFn: async () => {
      const { data } = await supabase
        .from('zones')
        .select('*, profiles:owner_id(username, display_name, avatar_url, zone_color)')
        .eq('id', id)
        .single();
      return data;
    },
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.bg, padding: 16, paddingTop: insets.top + 16 }}>
        <Skeleton width="100%" height={120} borderRadius={16} />
      </View>
    );
  }

  const owner = zone?.profiles as any;

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg, padding: 16, paddingTop: insets.top + 16 }}>
      <Animated.View entering={FadeInUp.duration(400)}>
        <Card variant="elevated" padding={20}>
          <Text
            style={{
              color: COLORS.text,
              fontSize: 20,
              fontFamily: 'SpaceGrotesk_700Bold',
              fontWeight: '700',
              marginBottom: 16,
            }}
          >
            Zone Details
          </Text>

          {owner ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <Avatar
                uri={owner.avatar_url}
                name={owner.display_name}
                size={48}
                borderColor={owner.zone_color}
              />
              <View style={{ flex: 1 }}>
                <Text style={{ color: COLORS.text, fontSize: 16, fontFamily: 'Inter_500Medium', fontWeight: '600' }}>
                  {owner.display_name}
                </Text>
                <Text style={{ color: COLORS.textMuted, fontSize: 13, fontFamily: 'Inter_400Regular' }}>
                  @{owner.username}
                </Text>
              </View>
              <Badge label="Owner" color={owner.zone_color ?? COLORS.primary} />
            </View>
          ) : (
            <Text style={{ color: COLORS.textMuted, fontSize: 14, fontFamily: 'Inter_400Regular', marginBottom: 16 }}>
              This zone is unclaimed
            </Text>
          )}

          <View style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: COLORS.textMuted, fontSize: 13, fontFamily: 'Inter_400Regular' }}>Cell ID</Text>
              <Text style={{ color: COLORS.text, fontSize: 13, fontFamily: 'SpaceMono_400Regular' }}>
                {zone?.cell_id?.slice(0, 12)}...
              </Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: COLORS.textMuted, fontSize: 13, fontFamily: 'Inter_400Regular' }}>Times Stolen</Text>
              <Text style={{ color: COLORS.error, fontSize: 13, fontFamily: 'SpaceMono_400Regular' }}>
                {zone?.stolen_count ?? 0}
              </Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: COLORS.textMuted, fontSize: 13, fontFamily: 'Inter_400Regular' }}>Claimed At</Text>
              <Text style={{ color: COLORS.text, fontSize: 13, fontFamily: 'Inter_400Regular' }}>
                {zone?.claimed_at ? new Date(zone.claimed_at).toLocaleDateString() : '-'}
              </Text>
            </View>
          </View>

          <View style={{ flexDirection: 'row', gap: 12, marginTop: 20 }}>
            <Button title="Challenge" onPress={() => router.push('/territory/takeover')} variant="danger" style={{ flex: 1 }} />
            <Button title="Close" onPress={() => router.back()} variant="ghost" style={{ flex: 1 }} />
          </View>
        </Card>
      </Animated.View>
    </View>
  );
}
