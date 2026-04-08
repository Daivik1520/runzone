import { View, Text } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { COLORS } from '@/lib/constants';
import { formatPace, formatDistance, formatDuration } from '@/lib/geo';

interface RunMetricsProps {
  distanceM: number;
  durationS: number;
  paceSecPerKm: number;
  calories?: number;
  zonesClaimed?: number;
  compact?: boolean;
}

function MetricItem({ label, value, large }: { label: string; value: string; large?: boolean }) {
  return (
    <View style={{ alignItems: 'center', flex: 1 }}>
      <Text
        style={{
          color: COLORS.text,
          fontSize: large ? 32 : 22,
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
          fontWeight: '500',
          letterSpacing: 0.8,
          textTransform: 'uppercase',
          marginTop: 2,
        }}
      >
        {label}
      </Text>
    </View>
  );
}

export function RunMetrics({
  distanceM,
  durationS,
  paceSecPerKm,
  calories,
  zonesClaimed,
  compact = false,
}: RunMetricsProps) {
  return (
    <Animated.View entering={FadeIn.duration(300)}>
      {/* Top row - primary metrics */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-around',
          paddingVertical: compact ? 8 : 16,
        }}
      >
        <MetricItem label="Time" value={formatDuration(durationS)} large={!compact} />
        <MetricItem label="Distance" value={formatDistance(distanceM)} large={!compact} />
        <MetricItem label="Pace" value={formatPace(paceSecPerKm)} large={!compact} />
      </View>

      {/* Bottom row - secondary metrics */}
      {!compact && (calories !== undefined || zonesClaimed !== undefined) && (
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-around',
            paddingVertical: 12,
            borderTopWidth: 1,
            borderTopColor: COLORS.border,
          }}
        >
          {calories !== undefined && (
            <MetricItem label="Calories" value={`${calories}`} />
          )}
          {zonesClaimed !== undefined && (
            <MetricItem label="Zones" value={`${zonesClaimed}`} />
          )}
        </View>
      )}
    </Animated.View>
  );
}
