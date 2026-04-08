import { View, Text } from 'react-native';
import { COLORS } from '@/lib/constants';
import { formatPace } from '@/lib/geo';
import type { RunSplit } from '@/types/run.types';

interface PaceChartProps {
  splits: RunSplit[];
}

export function PaceChart({ splits }: PaceChartProps) {
  if (splits.length === 0) {
    return (
      <View style={{ padding: 20, alignItems: 'center' }}>
        <Text style={{ color: COLORS.textMuted, fontFamily: 'Inter_400Regular', fontSize: 14 }}>
          Complete at least 1 km to see pace data
        </Text>
      </View>
    );
  }

  const maxPace = Math.max(...splits.map((s) => s.paceSecondsPerKm));
  const minPace = Math.min(...splits.map((s) => s.paceSecondsPerKm));
  const range = maxPace - minPace || 1;

  return (
    <View style={{ paddingVertical: 16 }}>
      <Text
        style={{
          color: COLORS.text,
          fontSize: 16,
          fontFamily: 'SpaceGrotesk_600SemiBold',
          fontWeight: '600',
          marginBottom: 16,
        }}
      >
        Pace per Kilometer
      </Text>
      <View style={{ gap: 8 }}>
        {splits.map((split) => {
          const barWidth = 0.3 + 0.7 * (1 - (split.paceSecondsPerKm - minPace) / range);
          const isFastest = split.paceSecondsPerKm === minPace;

          return (
            <View key={split.km} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text
                style={{
                  color: COLORS.textMuted,
                  fontSize: 12,
                  fontFamily: 'Inter_400Regular',
                  width: 30,
                  textAlign: 'right',
                }}
              >
                {split.km}
              </Text>
              <View style={{ flex: 1, height: 28, borderRadius: 6, overflow: 'hidden' }}>
                <View
                  style={{
                    width: `${barWidth * 100}%`,
                    height: '100%',
                    backgroundColor: isFastest ? COLORS.success : COLORS.primary,
                    borderRadius: 6,
                    justifyContent: 'center',
                    paddingLeft: 8,
                  }}
                >
                  <Text
                    style={{
                      color: '#0A0A0F',
                      fontSize: 12,
                      fontFamily: 'SpaceMono_400Regular',
                      fontWeight: '600',
                    }}
                  >
                    {formatPace(split.paceSecondsPerKm)}
                  </Text>
                </View>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}
