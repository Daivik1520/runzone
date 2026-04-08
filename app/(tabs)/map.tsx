import { useRef, useCallback, useState, useEffect } from 'react';
import { View, Text, Pressable, Dimensions } from 'react-native';
import { router } from 'expo-router';
import MapView, { PROVIDER_GOOGLE, Region } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Bell, Trophy } from 'lucide-react-native';
import { useTerritoryMap } from '@/hooks/useTerritoryMap';
import { useUserStore } from '@/store/userStore';
import { useGPS } from '@/hooks/useGPS';
import { TerritoryLayer } from '@/components/map/TerritoryLayer';
import { MapControls } from '@/components/map/MapControls';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { ZoneCellInfo } from '@/components/map/ZoneCell';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { Badge } from '@/components/ui/Badge';
import { COLORS } from '@/lib/constants';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function MapScreen() {
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView>(null);
  const profile = useUserStore((s) => s.profile);
  const { zones, isLoadingZones, selectedZone, onViewportChange, setSelectedZone } = useTerritoryMap();
  const { currentLocation } = useGPS({ enabled: true, highAccuracy: false });
  const [mapReady, setMapReady] = useState(false);

  const initialRegion = {
    latitude: currentLocation?.[0] ?? 37.7749,
    longitude: currentLocation?.[1] ?? -122.4194,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  };

  const handleRegionChange = useCallback(
    (region: Region) => {
      onViewportChange(
        {
          minLat: region.latitude - region.latitudeDelta / 2,
          maxLat: region.latitude + region.latitudeDelta / 2,
          minLng: region.longitude - region.longitudeDelta / 2,
          maxLng: region.longitude + region.longitudeDelta / 2,
        },
        Math.round(Math.log2(360 / region.longitudeDelta))
      );
    },
    [onViewportChange]
  );

  const recenter = useCallback(() => {
    if (currentLocation && mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: currentLocation[0],
        longitude: currentLocation[1],
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      });
    }
  }, [currentLocation]);

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
      {/* Map */}
      <MapView
        ref={mapRef}
        style={{ flex: 1 }}
        provider={PROVIDER_GOOGLE}
        initialRegion={initialRegion}
        showsUserLocation
        showsMyLocationButton={false}
        showsCompass={false}
        onRegionChangeComplete={handleRegionChange}
        onMapReady={() => setMapReady(true)}
        customMapStyle={darkMapStyle}
        userInterfaceStyle="dark"
      >
        {mapReady && (
          <TerritoryLayer
            zones={zones}
            currentUserId={profile?.id}
            onZonePress={setSelectedZone}
          />
        )}
      </MapView>

      {/* Top bar overlay */}
      <Animated.View
        entering={FadeIn.duration(400)}
        style={{
          position: 'absolute',
          top: insets.top,
          left: 16,
          right: 16,
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <View>
          <Text
            style={{
              color: COLORS.text,
              fontSize: 18,
              fontFamily: 'SpaceGrotesk_600SemiBold',
              fontWeight: '600',
              textShadowColor: 'rgba(0,0,0,0.8)',
              textShadowRadius: 4,
            }}
          >
            {profile?.displayName ?? 'Runner'}
          </Text>
          <Text
            style={{
              color: COLORS.primary,
              fontSize: 14,
              fontFamily: 'SpaceMono_400Regular',
              textShadowColor: 'rgba(0,0,0,0.8)',
              textShadowRadius: 4,
            }}
          >
            {(profile?.totalKm2 ?? 0).toFixed(3)} km²
          </Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable
            onPress={() => router.push('/leaderboard')}
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              backgroundColor: COLORS.surface + 'CC',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Trophy size={20} color={COLORS.warning} />
          </Pressable>
          <Pressable
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              backgroundColor: COLORS.surface + 'CC',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Bell size={20} color={COLORS.text} />
          </Pressable>
        </View>
      </Animated.View>

      {/* Map controls */}
      <MapControls
        onRecenter={recenter}
        onZoomIn={() => {}}
        onZoomOut={() => {}}
        onToggleLayers={() => {}}
      />

      {/* Start Run FAB */}
      <View
        style={{
          position: 'absolute',
          bottom: 140,
          right: 16,
        }}
      >
        <Button
          title="START RUN"
          onPress={() => router.push('/run/active')}
          variant="danger"
          size="lg"
          style={{ borderRadius: 28, paddingHorizontal: 24, shadowColor: COLORS.error, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8 }}
        />
      </View>

      {/* Bottom sheet */}
      <BottomSheet snapPoints={[120, SCREEN_HEIGHT * 0.5, SCREEN_HEIGHT * 0.85]}>
        {selectedZone ? (
          <ZoneCellInfo
            zone={selectedZone}
            onChallenge={() => router.push('/territory/takeover')}
          />
        ) : (
          <View style={{ gap: 16 }}>
            {/* Peek content */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View>
                <Text
                  style={{ color: COLORS.textMuted, fontSize: 12, fontFamily: 'Inter_500Medium', letterSpacing: 0.5 }}
                >
                  YOUR TERRITORY
                </Text>
                <Text
                  style={{ color: COLORS.text, fontSize: 24, fontFamily: 'SpaceMono_400Regular', fontWeight: '700' }}
                >
                  {(profile?.totalKm2 ?? 0).toFixed(3)} km²
                </Text>
              </View>
              <Badge label={`#${profile?.totalRuns ?? 0} runs`} color={COLORS.primary} size="md" />
            </View>

            {/* Stats */}
            <View style={{ flexDirection: 'row', gap: 12 }}>
              {[
                { label: 'Total Runs', value: `${profile?.totalRuns ?? 0}` },
                { label: 'Distance', value: `${((profile?.totalDistanceM ?? 0) / 1000).toFixed(1)}km` },
                { label: 'Streak', value: `${profile?.streakDays ?? 0}d` },
              ].map((stat) => (
                <View
                  key={stat.label}
                  style={{
                    flex: 1,
                    backgroundColor: COLORS.surface2,
                    borderRadius: 12,
                    padding: 12,
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ color: COLORS.text, fontSize: 18, fontFamily: 'SpaceMono_400Regular', fontWeight: '700' }}>
                    {stat.value}
                  </Text>
                  <Text style={{ color: COLORS.textMuted, fontSize: 11, fontFamily: 'Inter_400Regular', marginTop: 2 }}>
                    {stat.label}
                  </Text>
                </View>
              ))}
            </View>

            {isLoadingZones && (
              <View style={{ gap: 8 }}>
                <Skeleton width="100%" height={60} borderRadius={12} />
                <Skeleton width="100%" height={60} borderRadius={12} />
              </View>
            )}

            {/* Nearby activity placeholder */}
            <Text style={{ color: COLORS.textMuted, fontSize: 14, fontFamily: 'Inter_500Medium', marginTop: 8 }}>
              Nearby Activity
            </Text>
            {zones.length === 0 && !isLoadingZones && (
              <Text style={{ color: COLORS.textFaint, fontSize: 13, fontFamily: 'Inter_400Regular' }}>
                No territory claimed in this area yet. Be the first!
              </Text>
            )}
          </View>
        )}
      </BottomSheet>
    </View>
  );
}

// Dark map style for Google Maps
const darkMapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#0A0A0F' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0A0A0F' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#444455' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#18181F' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#1F1F28' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#111118' }] },
  { featureType: 'poi', elementType: 'geometry', stylers: [{ color: '#111118' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
];
