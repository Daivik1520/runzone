import { View, Text } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Card } from '@/components/ui/Card';
import { COLORS } from '@/lib/constants';
import { formatDistance, formatDuration, formatPace } from '@/lib/geo';

interface RunSummaryCardProps {
  distanceM: number;
  durationS: number;
  avgPaceSecPerKm: number;
  calories: number;
  zonesClaimed: number;
  zonesStolen: number;
  km2Claimed: number;
  onPress?: () => void;
}

function StatBox({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <View style={{ alignItems: 'center', flex: 1, paddingVertical: 8 }}>
      <Text
        style={{
          color: color || COLORS.text,
          fontSize: 20,
          fontFamily: 'SpaceMono_400Regular',
          fontWeight: '700',
        }}
      >
        {value}
      </Text>
      <Text
        style={{
          color: COLORS.textMuted,
          fontSize: 11,
          fontFamily: 'Inter_500Medium',
          letterSpacing: 0.5,
          textTransform: 'uppercase',
          marginTop: 2,
        }}
      >
        {label}
      </Text>
    </View>
  );
}

export function RunSummaryCard({
  distanceM,
  durationS,
  avgPaceSecPerKm,
  calories,
  zonesClaimed,
  zonesStolen,
  km2Claimed,
}: RunSummaryCardProps) {
  return (
    <Animated.View entering={FadeInUp.duration(500).delay(200)}>
      <Card variant="elevated" padding={20}>
        {/* Primary stats */}
        <View style={{ flexDirection: 'row', marginBottom: 16 }}>
          <StatBox label="Distance" value={formatDistance(distanceM)} />
          <StatBox label="Duration" value={formatDuration(durationS)} />
          <StatBox label="Avg Pace" value={formatPace(avgPaceSecPerKm)} />
        </View>

        {/* Divider */}
        <View style={{ height: 1, backgroundColor: COLORS.border, marginVertical: 8 }} />

        {/* Secondary stats */}
        <View style={{ flexDirection: 'row', marginTop: 8 }}>
          <StatBox label="Calories" value={`${calories}`} />
          <StatBox label="Zones" value={`${zonesClaimed}`} color={COLORS.primary} />
          <StatBox label="Stolen" value={`${zonesStolen}`} color={COLORS.error} />
        </View>

        {/* Territory impact */}
        <View
          style={{
            marginTop: 16,
            backgroundColor: COLORS.primaryDimmed,
            borderRadius: 12,
            padding: 12,
            alignItems: 'center',
          }}
        >
          <Text
            style={{
              color: COLORS.primary,
              fontSize: 14,
              fontFamily: 'Inter_500Medium',
              fontWeight: '500',
              textAlign: 'center',
            }}
          >
            You claimed {km2Claimed.toFixed(4)} km² of territory
          </Text>
        </View>
      </Card>
    </Animated.View>
  );
}
