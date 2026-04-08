import { View, Text, Pressable } from 'react-native';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { COLORS } from '@/lib/constants';
import { formatDistance, formatDuration } from '@/lib/geo';

interface ActivityCardProps {
  username: string;
  displayName: string;
  avatarUrl?: string | null;
  type: 'run' | 'zone_stolen' | 'takeover_won' | 'badge_earned' | 'club_joined';
  data: {
    distance_m?: number;
    duration_s?: number;
    zones_claimed?: number;
    km2_claimed?: number;
    badge_name?: string;
    club_name?: string;
  };
  timeAgo: string;
  onPress?: () => void;
}

function getActivityText(type: ActivityCardProps['type'], data: ActivityCardProps['data']): string {
  switch (type) {
    case 'run':
      return `ran ${formatDistance(data.distance_m ?? 0)} and claimed ${data.zones_claimed ?? 0} zones`;
    case 'zone_stolen':
      return 'had a zone stolen!';
    case 'takeover_won':
      return 'won a territory takeover!';
    case 'badge_earned':
      return `earned the "${data.badge_name}" badge`;
    case 'club_joined':
      return `joined ${data.club_name}`;
    default:
      return 'was active';
  }
}

export function ActivityCard({
  username,
  displayName,
  avatarUrl,
  type,
  data,
  timeAgo,
  onPress,
}: ActivityCardProps) {
  return (
    <Pressable onPress={onPress}>
      <Card variant="default" padding={14}>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Avatar uri={avatarUrl} name={displayName} size={40} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: COLORS.text, fontSize: 14, fontFamily: 'Inter_400Regular' }}>
              <Text style={{ fontFamily: 'Inter_500Medium', fontWeight: '600' }}>{displayName}</Text>
              {' '}{getActivityText(type, data)}
            </Text>
            {type === 'run' && data.duration_s && (
              <Text
                style={{
                  color: COLORS.textMuted,
                  fontSize: 12,
                  fontFamily: 'Inter_400Regular',
                  marginTop: 4,
                }}
              >
                {formatDuration(data.duration_s)} · {(data.km2_claimed ?? 0).toFixed(4)} km²
              </Text>
            )}
            <Text
              style={{
                color: COLORS.textFaint,
                fontSize: 11,
                fontFamily: 'Inter_400Regular',
                marginTop: 4,
              }}
            >
              {timeAgo}
            </Text>
          </View>
        </View>
      </Card>
    </Pressable>
  );
}
