import { useState } from 'react';
import { View, Text, FlatList, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { useLeaderboard } from '@/hooks/useLeaderboard';
import { useUserStore } from '@/store/userStore';
import { LeaderboardRow } from '@/components/social/LeaderboardRow';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { COLORS } from '@/lib/constants';

type Scope = 'global' | 'country' | 'city' | 'clubs';

export default function LeaderboardScreen() {
  const insets = useSafeAreaInsets();
  const profile = useUserStore((s) => s.profile);
  const [scope, setScope] = useState<Scope>('global');
  const { data: entries, isLoading } = useLeaderboard(scope);

  const scopes: { key: Scope; label: string }[] = [
    { key: 'global', label: 'Global' },
    { key: 'country', label: 'Country' },
    { key: 'city', label: 'City' },
    { key: 'clubs', label: 'Clubs' },
  ];

  const currentUserEntry = entries?.find((e) => e.id === profile?.id);

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
      {/* Header */}
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 16, paddingBottom: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <Pressable onPress={() => router.back()}>
            <ArrowLeft size={24} color={COLORS.text} />
          </Pressable>
          <Text style={{ color: COLORS.text, fontSize: 24, fontFamily: 'SpaceGrotesk_700Bold', fontWeight: '700' }}>
            Leaderboard
          </Text>
        </View>

        {/* Scope tabs */}
        <View style={{ flexDirection: 'row', gap: 4, backgroundColor: COLORS.surface, borderRadius: 12, padding: 4 }}>
          {scopes.map((s) => (
            <Pressable
              key={s.key}
              onPress={() => setScope(s.key)}
              style={{
                flex: 1,
                paddingVertical: 8,
                borderRadius: 8,
                backgroundColor: scope === s.key ? COLORS.surfaceDynamic : 'transparent',
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  color: scope === s.key ? COLORS.text : COLORS.textMuted,
                  fontSize: 13,
                  fontFamily: 'Inter_500Medium',
                  fontWeight: scope === s.key ? '600' : '400',
                }}
              >
                {s.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Leaderboard list */}
      <FlatList
        data={entries}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 80 }}
        ListEmptyComponent={
          isLoading ? (
            <View style={{ gap: 8 }}>
              {Array.from({ length: 10 }).map((_, i) => (
                <Skeleton key={i} width="100%" height={60} borderRadius={12} />
              ))}
            </View>
          ) : (
            <EmptyState
              icon="🏆"
              title="No rankings yet"
              description="Start running to appear on the leaderboard!"
            />
          )
        }
        renderItem={({ item, index }) => (
          <LeaderboardRow
            entry={item}
            index={index}
            isCurrentUser={item.id === profile?.id}
          />
        )}
      />

      {/* Sticky current user row */}
      {currentUserEntry && (
        <View
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: COLORS.surface,
            borderTopWidth: 1,
            borderTopColor: COLORS.border,
            paddingHorizontal: 16,
            paddingBottom: insets.bottom + 8,
            paddingTop: 8,
          }}
        >
          <LeaderboardRow
            entry={currentUserEntry}
            index={currentUserEntry.rank - 1}
            isCurrentUser
          />
        </View>
      )}
    </View>
  );
}
