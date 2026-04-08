import { View, Text, ScrollView, FlatList } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { ArrowLeft } from 'lucide-react-native';
import { Pressable } from 'react-native';
import { supabase } from '@/lib/supabase';
import { useUserStore } from '@/store/userStore';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { COLORS } from '@/lib/constants';

export default function ClubDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const profile = useUserStore((s) => s.profile);
  const updateProfile = useUserStore((s) => s.updateProfile);

  const { data: club, isLoading } = useQuery({
    queryKey: ['club', id],
    queryFn: async () => {
      const { data } = await supabase.from('clubs').select('*').eq('id', id).single();
      return data;
    },
    enabled: !!id,
  });

  const { data: members } = useQuery({
    queryKey: ['club-members', id],
    queryFn: async () => {
      const { data } = await supabase
        .from('profiles')
        .select('id, username, display_name, avatar_url, zone_color, total_km2')
        .eq('club_id', id)
        .order('total_km2', { ascending: false });
      return data ?? [];
    },
    enabled: !!id,
  });

  const isMember = profile?.clubId === id;
  const isOwner = club?.owner_id === profile?.id;

  const handleJoin = async () => {
    if (!profile || !id) return;
    await supabase.from('profiles').update({ club_id: id }).eq('id', profile.id);
    await supabase.from('clubs').update({ member_count: (club?.member_count ?? 0) + 1 }).eq('id', id);
    await updateProfile({ clubId: id });
  };

  const handleLeave = async () => {
    if (!profile || !id) return;
    await supabase.from('profiles').update({ club_id: null }).eq('id', profile.id);
    await supabase.from('clubs').update({ member_count: Math.max(0, (club?.member_count ?? 1) - 1) }).eq('id', id);
    await updateProfile({ clubId: null });
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.bg, padding: 16, paddingTop: insets.top + 16 }}>
        <Skeleton width="100%" height={200} borderRadius={16} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <View
        style={{
          paddingTop: insets.top + 8,
          paddingHorizontal: 16,
          paddingBottom: 12,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <Pressable onPress={() => router.back()}>
          <ArrowLeft size={24} color={COLORS.text} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 32 }}>
        <Animated.View entering={FadeInUp.duration(400)}>
          <Card variant="elevated" padding={24} style={{ alignItems: 'center', marginBottom: 24 }}>
            <Avatar uri={club?.avatar_url} name={club?.name ?? ''} size={72} borderColor={club?.color} />
            <Text
              style={{
                color: COLORS.text,
                fontSize: 24,
                fontFamily: 'SpaceGrotesk_700Bold',
                fontWeight: '700',
                marginTop: 12,
              }}
            >
              {club?.name}
            </Text>
            {club?.description && (
              <Text
                style={{
                  color: COLORS.textMuted,
                  fontSize: 14,
                  fontFamily: 'Inter_400Regular',
                  textAlign: 'center',
                  marginTop: 8,
                }}
              >
                {club.description}
              </Text>
            )}

            <View style={{ flexDirection: 'row', gap: 24, marginTop: 20 }}>
              <View style={{ alignItems: 'center' }}>
                <Text style={{ color: COLORS.text, fontSize: 20, fontFamily: 'SpaceMono_400Regular', fontWeight: '700' }}>
                  {club?.member_count ?? 0}
                </Text>
                <Text style={{ color: COLORS.textMuted, fontSize: 12, fontFamily: 'Inter_400Regular' }}>Members</Text>
              </View>
              <View style={{ alignItems: 'center' }}>
                <Text style={{ color: COLORS.primary, fontSize: 20, fontFamily: 'SpaceMono_400Regular', fontWeight: '700' }}>
                  {(club?.total_km2 ?? 0).toFixed(2)}
                </Text>
                <Text style={{ color: COLORS.textMuted, fontSize: 12, fontFamily: 'Inter_400Regular' }}>km²</Text>
              </View>
            </View>

            <View style={{ marginTop: 20, width: '100%' }}>
              {isMember ? (
                isOwner ? (
                  <Badge label="Club Owner" color={COLORS.warning} size="md" />
                ) : (
                  <Button title="Leave Club" onPress={handleLeave} variant="danger" fullWidth />
                )
              ) : (
                <Button title="Join Club" onPress={handleJoin} fullWidth />
              )}
            </View>
          </Card>
        </Animated.View>

        {/* Members list */}
        <Text
          style={{
            color: COLORS.text,
            fontSize: 18,
            fontFamily: 'SpaceGrotesk_600SemiBold',
            fontWeight: '600',
            marginBottom: 12,
          }}
        >
          Members
        </Text>
        <View style={{ gap: 8 }}>
          {members?.map((member, index) => (
            <Card key={member.id} variant="default" padding={12}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <Text style={{ color: COLORS.textMuted, fontSize: 14, fontFamily: 'SpaceMono_400Regular', width: 24 }}>
                  {index + 1}
                </Text>
                <Avatar uri={member.avatar_url} name={member.display_name} size={36} borderColor={member.zone_color} />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: COLORS.text, fontSize: 14, fontFamily: 'Inter_500Medium', fontWeight: '600' }}>
                    {member.display_name}
                  </Text>
                  <Text style={{ color: COLORS.textMuted, fontSize: 12, fontFamily: 'Inter_400Regular' }}>
                    @{member.username}
                  </Text>
                </View>
                <Text style={{ color: COLORS.primary, fontSize: 14, fontFamily: 'SpaceMono_400Regular' }}>
                  {member.total_km2.toFixed(2)} km²
                </Text>
              </View>
            </Card>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
