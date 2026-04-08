import { View, Text, Pressable } from 'react-native';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Users } from 'lucide-react-native';
import { COLORS } from '@/lib/constants';

interface ClubCardProps {
  id: string;
  name: string;
  description?: string | null;
  avatarUrl?: string | null;
  color: string;
  memberCount: number;
  totalKm2: number;
  isPublic: boolean;
  isMember?: boolean;
  onPress?: () => void;
}

export function ClubCard({
  name,
  description,
  avatarUrl,
  color,
  memberCount,
  totalKm2,
  isPublic,
  isMember,
  onPress,
}: ClubCardProps) {
  return (
    <Pressable onPress={onPress}>
      <Card variant="elevated" padding={16}>
        <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
          <Avatar uri={avatarUrl} name={name} size={48} borderColor={color} />
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text
                style={{
                  color: COLORS.text,
                  fontSize: 16,
                  fontFamily: 'SpaceGrotesk_600SemiBold',
                  fontWeight: '600',
                  flex: 1,
                }}
                numberOfLines={1}
              >
                {name}
              </Text>
              {isMember && <Badge label="Member" color={COLORS.primary} />}
              {!isPublic && <Badge label="Private" color={COLORS.warning} />}
            </View>
            {description && (
              <Text
                style={{
                  color: COLORS.textMuted,
                  fontSize: 13,
                  fontFamily: 'Inter_400Regular',
                  marginTop: 4,
                }}
                numberOfLines={2}
              >
                {description}
              </Text>
            )}
            <View style={{ flexDirection: 'row', gap: 16, marginTop: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Users size={14} color={COLORS.textMuted} />
                <Text style={{ color: COLORS.textMuted, fontSize: 12, fontFamily: 'Inter_400Regular' }}>
                  {memberCount}
                </Text>
              </View>
              <Text style={{ color: COLORS.textMuted, fontSize: 12, fontFamily: 'Inter_400Regular' }}>
                {totalKm2.toFixed(2)} km²
              </Text>
            </View>
          </View>
        </View>
      </Card>
    </Pressable>
  );
}
