import { View, Text, FlatList, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Plus } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { ClubCard } from '@/components/social/ClubCard';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { useUserStore } from '@/store/userStore';
import { COLORS } from '@/lib/constants';

export default function ClubBrowserScreen() {
  const insets = useSafeAreaInsets();
  const profile = useUserStore((s) => s.profile);

  const { data: clubs, isLoading } = useQuery({
    queryKey: ['all-clubs'],
    queryFn: async () => {
      const { data } = await supabase
        .from('clubs')
        .select('*')
        .eq('is_public', true)
        .order('total_km2', { ascending: false });
      return data ?? [];
    },
  });

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <View
        style={{
          paddingTop: insets.top + 8,
          paddingHorizontal: 16,
          paddingBottom: 12,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottomWidth: 1,
          borderBottomColor: COLORS.border,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Pressable onPress={() => router.back()}>
            <ArrowLeft size={24} color={COLORS.text} />
          </Pressable>
          <Text style={{ color: COLORS.text, fontSize: 20, fontFamily: 'SpaceGrotesk_600SemiBold', fontWeight: '600' }}>
            Clubs
          </Text>
        </View>
        <Pressable onPress={() => router.push('/club/create')}>
          <Plus size={24} color={COLORS.primary} />
        </Pressable>
      </View>

      <FlatList
        data={clubs}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: insets.bottom + 32 }}
        ListEmptyComponent={
          isLoading ? (
            <View style={{ gap: 12 }}>
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} width="100%" height={100} borderRadius={12} />
              ))}
            </View>
          ) : (
            <EmptyState
              icon="🏛️"
              title="No clubs yet"
              description="Be the first to create a club!"
              actionLabel="Create Club"
              onAction={() => router.push('/club/create')}
            />
          )
        }
        renderItem={({ item }) => (
          <ClubCard
            id={item.id}
            name={item.name}
            description={item.description}
            avatarUrl={item.avatar_url}
            color={item.color}
            memberCount={item.member_count}
            totalKm2={item.total_km2}
            isPublic={item.is_public}
            isMember={profile?.clubId === item.id}
            onPress={() => router.push(`/club/${item.id}`)}
          />
        )}
      />
    </View>
  );
}
