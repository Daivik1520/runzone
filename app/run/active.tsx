import { useEffect, useState, useCallback, useRef } from 'react';
import { View, Text, Pressable, Alert } from 'react-native';
import { router } from 'expo-router';
import MapView, { PROVIDER_GOOGLE } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInUp, useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { Pause, Play, Square, X } from 'lucide-react-native';
import { useRunSession } from '@/hooks/useRunSession';
import { RunTrail } from '@/components/map/RunTrail';
import { TerritoryLayer } from '@/components/map/TerritoryLayer';
import { RunCountdown } from '@/components/run/RunCountdown';
import { RunMetrics } from '@/components/run/RunMetrics';
import { Button } from '@/components/ui/Button';
import { useUserStore } from '@/store/userStore';
import { useMapStore } from '@/store/mapStore';
import { COLORS } from '@/lib/constants';
import { formatDuration, formatDistance, formatPace } from '@/lib/geo';
import { estimateCalories } from '@/lib/geo';

export default function ActiveRunScreen() {
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView>(null);
  const profile = useUserStore((s) => s.profile);
  const zones = useMapStore((s) => s.zones);
  const {
    status,
    coords,
    distanceM,
    currentPaceSecPerKm,
    claimedCellCount,
    elapsedSeconds,
    hasPermission,
    currentLocation,
    initiateRun,
    pauseRun,
    resumeRun,
    finishRun,
    cancelCountdown,
    reset,
  } = useRunSession();

  const [showConfirmStop, setShowConfirmStop] = useState(false);
  const [saving, setSaving] = useState(false);

  // Timer update
  const [displayTime, setDisplayTime] = useState(0);
  useEffect(() => {
    if (status !== 'active') return;
    const timer = setInterval(() => {
      setDisplayTime(elapsedSeconds);
    }, 1000);
    return () => clearInterval(timer);
  }, [status, elapsedSeconds]);

  // Start run on mount
  useEffect(() => {
    initiateRun();
    return () => {
      // cleanup if navigated away without finishing
    };
  }, []);

  // Follow user location on map
  useEffect(() => {
    if (currentLocation && mapRef.current && status === 'active') {
      mapRef.current.animateToRegion({
        latitude: currentLocation[0],
        longitude: currentLocation[1],
        latitudeDelta: 0.003,
        longitudeDelta: 0.003,
      }, 500);
    }
  }, [currentLocation, status]);

  const handleStop = useCallback(async () => {
    if (distanceM < 10) {
      Alert.alert('Too Short', 'Run at least 10 meters before ending.');
      return;
    }
    setSaving(true);
    const summary = await finishRun();
    setSaving(false);
    if (summary?.id) {
      router.replace(`/run/summary/${summary.id}`);
    } else {
      router.back();
    }
  }, [distanceM, finishRun]);

  const handleCancel = useCallback(() => {
    Alert.alert(
      'Discard Run?',
      'Your progress will not be saved.',
      [
        { text: 'Continue Running', style: 'cancel' },
        {
          text: 'Discard',
          style: 'destructive',
          onPress: () => {
            reset();
            router.back();
          },
        },
      ]
    );
  }, [reset]);

  const initialRegion = {
    latitude: currentLocation?.[0] ?? 37.7749,
    longitude: currentLocation?.[1] ?? -122.4194,
    latitudeDelta: 0.005,
    longitudeDelta: 0.005,
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
      {/* Countdown overlay */}
      {status === 'countdown' && (
        <RunCountdown onComplete={() => {}} />
      )}

      {/* Map */}
      <MapView
        ref={mapRef}
        style={{ flex: 1 }}
        provider={PROVIDER_GOOGLE}
        initialRegion={initialRegion}
        showsUserLocation
        showsMyLocationButton={false}
        showsCompass={false}
        customMapStyle={darkMapStyle}
        userInterfaceStyle="dark"
      >
        <RunTrail coordinates={coords} color={profile?.zoneColor} strokeWidth={5} />
        <TerritoryLayer zones={zones} currentUserId={profile?.id} />
      </MapView>

      {/* Close button */}
      <Pressable
        onPress={handleCancel}
        style={{
          position: 'absolute',
          top: insets.top + 8,
          left: 16,
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: COLORS.surface + 'CC',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <X size={20} color={COLORS.text} />
      </Pressable>

      {/* Zones claimed indicator */}
      <Animated.View
        entering={FadeIn.duration(400)}
        style={{
          position: 'absolute',
          top: insets.top + 8,
          right: 16,
          backgroundColor: COLORS.primaryDimmed,
          borderRadius: 12,
          paddingHorizontal: 12,
          paddingVertical: 8,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
        }}
      >
        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.primary }} />
        <Text style={{ color: COLORS.primary, fontSize: 14, fontFamily: 'SpaceMono_400Regular', fontWeight: '700' }}>
          {claimedCellCount} zones
        </Text>
      </Animated.View>

      {/* HUD Overlay - Top metrics */}
      <Animated.View
        entering={FadeInUp.duration(400)}
        style={{
          position: 'absolute',
          top: insets.top + 56,
          left: 16,
          right: 16,
          backgroundColor: COLORS.surface + 'E8',
          borderRadius: 16,
          padding: 16,
        }}
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
          <View style={{ alignItems: 'center' }}>
            <Text style={{ color: COLORS.text, fontSize: 28, fontFamily: 'SpaceMono_400Regular', fontWeight: '700' }}>
              {formatDuration(displayTime)}
            </Text>
            <Text style={{ color: COLORS.textMuted, fontSize: 11, fontFamily: 'Inter_500Medium', letterSpacing: 0.5 }}>
              TIME
            </Text>
          </View>
          <View style={{ alignItems: 'center' }}>
            <Text style={{ color: COLORS.text, fontSize: 28, fontFamily: 'SpaceMono_400Regular', fontWeight: '700' }}>
              {formatDistance(distanceM)}
            </Text>
            <Text style={{ color: COLORS.textMuted, fontSize: 11, fontFamily: 'Inter_500Medium', letterSpacing: 0.5 }}>
              DISTANCE
            </Text>
          </View>
          <View style={{ alignItems: 'center' }}>
            <Text style={{ color: COLORS.text, fontSize: 28, fontFamily: 'SpaceMono_400Regular', fontWeight: '700' }}>
              {formatPace(currentPaceSecPerKm)}
            </Text>
            <Text style={{ color: COLORS.textMuted, fontSize: 11, fontFamily: 'Inter_500Medium', letterSpacing: 0.5 }}>
              PACE
            </Text>
          </View>
        </View>
      </Animated.View>

      {/* Bottom controls */}
      <View
        style={{
          position: 'absolute',
          bottom: insets.bottom + 24,
          left: 0,
          right: 0,
          alignItems: 'center',
          gap: 16,
        }}
      >
        {/* Secondary metrics */}
        <View
          style={{
            flexDirection: 'row',
            gap: 24,
            backgroundColor: COLORS.surface + 'CC',
            borderRadius: 12,
            paddingHorizontal: 20,
            paddingVertical: 8,
          }}
        >
          <View style={{ alignItems: 'center' }}>
            <Text style={{ color: COLORS.text, fontSize: 16, fontFamily: 'SpaceMono_400Regular', fontWeight: '700' }}>
              {formatPace(currentPaceSecPerKm)}
            </Text>
            <Text style={{ color: COLORS.textMuted, fontSize: 10, fontFamily: 'Inter_400Regular' }}>Avg Pace</Text>
          </View>
          <View style={{ alignItems: 'center' }}>
            <Text style={{ color: COLORS.text, fontSize: 16, fontFamily: 'SpaceMono_400Regular', fontWeight: '700' }}>
              {estimateCalories(distanceM, displayTime)}
            </Text>
            <Text style={{ color: COLORS.textMuted, fontSize: 10, fontFamily: 'Inter_400Regular' }}>Cal</Text>
          </View>
          <View style={{ alignItems: 'center' }}>
            <Text style={{ color: COLORS.primary, fontSize: 16, fontFamily: 'SpaceMono_400Regular', fontWeight: '700' }}>
              {claimedCellCount}
            </Text>
            <Text style={{ color: COLORS.textMuted, fontSize: 10, fontFamily: 'Inter_400Regular' }}>Zones</Text>
          </View>
        </View>

        {/* Control buttons */}
        <View style={{ flexDirection: 'row', gap: 20, alignItems: 'center' }}>
          {/* Pause/Resume */}
          <Pressable
            onPress={status === 'paused' ? resumeRun : pauseRun}
            style={{
              width: 64,
              height: 64,
              borderRadius: 32,
              backgroundColor: COLORS.surface,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 2,
              borderColor: COLORS.border,
            }}
          >
            {status === 'paused' ? (
              <Play size={28} color={COLORS.primary} fill={COLORS.primary} />
            ) : (
              <Pause size={28} color={COLORS.warning} />
            )}
          </Pressable>

          {/* Stop */}
          <Pressable
            onPress={handleStop}
            disabled={saving}
            style={{
              width: 72,
              height: 72,
              borderRadius: 36,
              backgroundColor: COLORS.error,
              alignItems: 'center',
              justifyContent: 'center',
              shadowColor: COLORS.error,
              shadowOpacity: 0.4,
              shadowRadius: 12,
              elevation: 8,
            }}
          >
            <Square size={32} color="#FFFFFF" fill="#FFFFFF" />
          </Pressable>
        </View>

        {status === 'paused' && (
          <Text style={{ color: COLORS.warning, fontSize: 14, fontFamily: 'Inter_500Medium' }}>
            Run Paused
          </Text>
        )}
      </View>
    </View>
  );
}

const darkMapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#0A0A0F' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0A0A0F' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#444455' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#18181F' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#1F1F28' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#111118' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
];
