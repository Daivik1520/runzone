import { View, Text, ScrollView, Share } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import Animated, { FadeInUp, FadeIn } from 'react-native-reanimated';
import MapView, { PROVIDER_GOOGLE, Polyline } from 'react-native-maps';
import { Share2 } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { RunSummaryCard } from '@/components/run/RunSummaryCard';
import { PaceChart } from '@/components/run/PaceChart';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { COLORS } from '@/lib/constants';
import { getBoundingBox } from '@/lib/geo';
import type { RunSplit } from '@/types/run.types';

export default function RunSummaryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();

  const { data: run, isLoading } = useQuery({
    queryKey: ['run', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('runs')
        .select('*')
        .eq('id', id)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  const routeCoords = run?.route_json
    ? (run.route_json as Array<{ lat: number; lng: number }>).map((p) => ({
        latitude: p.lat,
        longitude: p.lng,
      }))
    : [];

  const mapRegion = routeCoords.length > 0
    ? (() => {
        const lats = routeCoords.map((c) => c.latitude);
        const lngs = routeCoords.map((c) => c.longitude);
        const minLat = Math.min(...lats);
        const maxLat = Math.max(...lats);
        const minLng = Math.min(...lngs);
        const maxLng = Math.max(...lngs);
        return {
          latitude: (minLat + maxLat) / 2,
          longitude: (minLng + maxLng) / 2,
          latitudeDelta: (maxLat - minLat) * 1.3 + 0.002,
          longitudeDelta: (maxLng - minLng) * 1.3 + 0.002,
        };
      })()
    : undefined;

  const handleShare = async () => {
    if (!run) return;
    const km = (run.distance_m / 1000).toFixed(2);
    await Share.share({
      message: `I just ran ${km}km and claimed ${run.zone_count} zones on RUNZONE!`,
    });
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.bg, padding: 16, paddingTop: insets.top + 16 }}>
        <Skeleton width="100%" height={200} borderRadius={16} />
        <View style={{ marginTop: 16, gap: 12 }}>
          <Skeleton width="100%" height={150} borderRadius={16} />
          <Skeleton width="100%" height={100} borderRadius={16} />
        </View>
      </View>
    );
  }

  if (!run) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.bg, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: COLORS.textMuted, fontSize: 16, fontFamily: 'Inter_400Regular' }}>
          Run not found
        </Text>
        <Button title="Go Back" onPress={() => router.back()} variant="ghost" style={{ marginTop: 16 }} />
      </View>
    );
  }

  const splits = (run.splits as RunSplit[]) ?? [];

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top,
          paddingBottom: insets.bottom + 32,
        }}
      >
        {/* Route map hero */}
        <Animated.View entering={FadeIn.duration(500)}>
          <View style={{ height: 260 }}>
            {mapRegion && routeCoords.length > 1 ? (
              <MapView
                style={{ flex: 1 }}
                provider={PROVIDER_GOOGLE}
                region={mapRegion}
                scrollEnabled={false}
                zoomEnabled={false}
                rotateEnabled={false}
                pitchEnabled={false}
                customMapStyle={darkMapStyle}
                userInterfaceStyle="dark"
              >
                <Polyline
                  coordinates={routeCoords}
                  strokeColor={COLORS.primary}
                  strokeWidth={4}
                />
              </MapView>
            ) : (
              <View
                style={{
                  flex: 1,
                  backgroundColor: COLORS.surface,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ color: COLORS.textMuted, fontSize: 14, fontFamily: 'Inter_400Regular' }}>
                  No route data available
                </Text>
              </View>
            )}
          </View>
        </Animated.View>

        {/* Content */}
        <View style={{ padding: 16, gap: 16 }}>
          {/* Header */}
          <Animated.View entering={FadeInUp.duration(400).delay(100)}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View>
                <Text
                  style={{
                    color: COLORS.text,
                    fontSize: 24,
                    fontFamily: 'SpaceGrotesk_700Bold',
                    fontWeight: '700',
                  }}
                >
                  Run Complete!
                </Text>
                <Text style={{ color: COLORS.textMuted, fontSize: 13, fontFamily: 'Inter_400Regular', marginTop: 4 }}>
                  {new Date(run.started_at).toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </Text>
              </View>
              <Button
                title="Share"
                onPress={handleShare}
                variant="secondary"
                size="sm"
                icon={<Share2 size={16} color={COLORS.primary} />}
              />
            </View>
          </Animated.View>

          {/* Summary card */}
          <RunSummaryCard
            distanceM={run.distance_m}
            durationS={run.duration_s}
            avgPaceSecPerKm={run.avg_pace_s_km ?? 0}
            calories={run.calories}
            zonesClaimed={run.zone_count}
            zonesStolen={0}
            km2Claimed={run.km2_claimed}
          />

          {/* Pace chart */}
          <Animated.View entering={FadeInUp.duration(400).delay(400)}>
            <Card variant="default" padding={16}>
              <PaceChart splits={splits} />
            </Card>
          </Animated.View>

          {/* Territory impact */}
          <Animated.View entering={FadeInUp.duration(400).delay(500)}>
            <Card variant="elevated" padding={20}>
              <Text
                style={{
                  color: COLORS.text,
                  fontSize: 16,
                  fontFamily: 'SpaceGrotesk_600SemiBold',
                  fontWeight: '600',
                  marginBottom: 12,
                }}
              >
                Territory Impact
              </Text>
              <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
                <View style={{ alignItems: 'center' }}>
                  <Text style={{ color: COLORS.primary, fontSize: 28, fontFamily: 'SpaceMono_400Regular', fontWeight: '700' }}>
                    {run.zone_count}
                  </Text>
                  <Text style={{ color: COLORS.textMuted, fontSize: 12, fontFamily: 'Inter_400Regular' }}>
                    Zones Claimed
                  </Text>
                </View>
                <View style={{ alignItems: 'center' }}>
                  <Text style={{ color: COLORS.text, fontSize: 28, fontFamily: 'SpaceMono_400Regular', fontWeight: '700' }}>
                    {run.km2_claimed.toFixed(4)}
                  </Text>
                  <Text style={{ color: COLORS.textMuted, fontSize: 12, fontFamily: 'Inter_400Regular' }}>
                    km² Claimed
                  </Text>
                </View>
              </View>
            </Card>
          </Animated.View>

          {/* Done button */}
          <Animated.View entering={FadeInUp.duration(400).delay(600)}>
            <Button
              title="Done"
              onPress={() => router.replace('/(tabs)/map')}
              fullWidth
              size="lg"
            />
          </Animated.View>
        </View>
      </ScrollView>
    </View>
  );
}

const darkMapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#0A0A0F' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0A0A0F' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#444455' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#18181F' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#111118' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
];
