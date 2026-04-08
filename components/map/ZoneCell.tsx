import { memo } from 'react';
import { View, Text, Pressable } from 'react-native';
import { COLORS } from '@/lib/constants';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import type { ZoneCell as ZoneCellType } from '@/types/territory.types';

interface ZoneCellInfoProps {
  zone: ZoneCellType;
  ownerName?: string;
  ownerAvatar?: string | null;
  onChallenge?: () => void;
}

function ZoneCellInfoInner({ zone, ownerName, ownerAvatar, onChallenge }: ZoneCellInfoProps) {
  return (
    <View
      style={{
        backgroundColor: COLORS.surface2,
        borderRadius: 16,
        padding: 16,
        gap: 12,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Avatar uri={ownerAvatar} name={ownerName || 'Unknown'} size={44} borderColor={zone.color} />
        <View style={{ flex: 1 }}>
          <Text
            style={{
              color: COLORS.text,
              fontSize: 16,
              fontFamily: 'SpaceGrotesk_600SemiBold',
              fontWeight: '600',
            }}
          >
            {ownerName || 'Unclaimed'}
          </Text>
          <Text
            style={{
              color: COLORS.textMuted,
              fontSize: 13,
              fontFamily: 'Inter_400Regular',
            }}
          >
            Stolen {zone.stolenCount} times
          </Text>
        </View>
        <Badge label={zone.stolenCount > 10 ? 'Contested' : 'Held'} color={zone.color} />
      </View>

      {onChallenge && (
        <Pressable
          onPress={onChallenge}
          style={{
            backgroundColor: COLORS.error + '20',
            borderRadius: 12,
            padding: 12,
            alignItems: 'center',
          }}
        >
          <Text
            style={{
              color: COLORS.error,
              fontSize: 14,
              fontFamily: 'Inter_500Medium',
              fontWeight: '600',
            }}
          >
            Challenge for this zone
          </Text>
        </Pressable>
      )}
    </View>
  );
}

export const ZoneCellInfo = memo(ZoneCellInfoInner);
