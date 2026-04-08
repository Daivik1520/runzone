import { View, Text, Pressable } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { Avatar } from '@/components/ui/Avatar';
import { COLORS } from '@/lib/constants';
import type { LeaderboardEntry } from '@/types/user.types';

interface LeaderboardRowProps {
  entry: LeaderboardEntry;
  index: number;
  isCurrentUser?: boolean;
  onPress?: () => void;
}

function getRankDisplay(rank: number): { text: string; color: string } {
  switch (rank) {
    case 1:
      return { text: '👑', color: '#FFD700' };
    case 2:
      return { text: '🥈', color: '#C0C0C0' };
    case 3:
      return { text: '🥉', color: '#CD7F32' };
    default:
      return { text: `${rank}`, color: COLORS.textMuted };
  }
}

export function LeaderboardRow({ entry, index, isCurrentUser, onPress }: LeaderboardRowProps) {
  const rank = getRankDisplay(entry.rank);

  return (
    <Animated.View entering={FadeInRight.duration(300).delay(index * 50)}>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          padding: 12,
          borderRadius: 12,
          backgroundColor: isCurrentUser
            ? COLORS.primaryDimmed
            : pressed
            ? COLORS.surfaceDynamic
            : 'transparent',
          gap: 12,
        })}
      >
        {/* Rank */}
        <View style={{ width: 36, alignItems: 'center' }}>
          {entry.rank <= 3 ? (
            <Text style={{ fontSize: 24 }}>{rank.text}</Text>
          ) : (
            <Text
              style={{
                color: rank.color,
                fontSize: 16,
                fontFamily: 'SpaceMono_400Regular',
                fontWeight: '600',
              }}
            >
              {rank.text}
            </Text>
          )}
        </View>

        {/* Avatar */}
        <Avatar
          uri={entry.avatarUrl}
          name={entry.displayName}
          size={40}
          borderColor={entry.zoneColor}
        />

        {/* Info */}
        <View style={{ flex: 1 }}>
          <Text
            style={{
              color: isCurrentUser ? COLORS.primary : COLORS.text,
              fontSize: 15,
              fontFamily: 'Inter_500Medium',
              fontWeight: '600',
            }}
            numberOfLines={1}
          >
            {entry.displayName}
          </Text>
          <Text
            style={{
              color: COLORS.textMuted,
              fontSize: 12,
              fontFamily: 'Inter_400Regular',
            }}
          >
            @{entry.username}
          </Text>
        </View>

        {/* Territory */}
        <View style={{ alignItems: 'flex-end' }}>
          <Text
            style={{
              color: COLORS.text,
              fontSize: 15,
              fontFamily: 'SpaceMono_400Regular',
              fontWeight: '700',
            }}
          >
            {entry.totalKm2.toFixed(2)}
          </Text>
          <Text
            style={{
              color: COLORS.textMuted,
              fontSize: 11,
              fontFamily: 'Inter_400Regular',
            }}
          >
            km²
          </Text>
        </View>

        {/* Rank change indicator */}
        {entry.rankChange !== undefined && entry.rankChange !== 0 && (
          <View style={{ width: 36, alignItems: 'center' }}>
            <Text
              style={{
                color: entry.rankChange > 0 ? COLORS.success : COLORS.error,
                fontSize: 12,
                fontFamily: 'Inter_500Medium',
                fontWeight: '600',
              }}
            >
              {entry.rankChange > 0 ? `+${entry.rankChange} ↑` : `${entry.rankChange} ↓`}
            </Text>
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}
