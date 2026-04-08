import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { LeaderboardEntry } from '@/types/user.types';

type LeaderboardScope = 'global' | 'country' | 'city' | 'clubs';

async function fetchLeaderboard(scope: LeaderboardScope): Promise<LeaderboardEntry[]> {
  if (scope === 'clubs') {
    const { data, error } = await supabase
      .from('clubs')
      .select('*')
      .order('total_km2', { ascending: false })
      .limit(100);

    if (error || !data) return [];

    return data.map((club, index) => ({
      id: club.id,
      username: club.name,
      displayName: club.name,
      avatarUrl: club.avatar_url,
      zoneColor: club.color,
      totalKm2: club.total_km2,
      totalRuns: 0,
      totalDistanceM: 0,
      streakDays: 0,
      clubId: null,
      rank: index + 1,
    }));
  }

  // For global/country/city, query the materialized view
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .gt('total_km2', 0)
    .order('total_km2', { ascending: false })
    .limit(100);

  if (error || !data) return [];

  return data.map((p, index) => ({
    id: p.id,
    username: p.username,
    displayName: p.display_name,
    avatarUrl: p.avatar_url,
    zoneColor: p.zone_color,
    totalKm2: p.total_km2,
    totalRuns: p.total_runs,
    totalDistanceM: p.total_distance_m,
    streakDays: p.streak_days,
    clubId: p.club_id,
    rank: index + 1,
  }));
}

export function useLeaderboard(scope: LeaderboardScope = 'global') {
  return useQuery({
    queryKey: ['leaderboard', scope],
    queryFn: () => fetchLeaderboard(scope),
    staleTime: 60_000, // refresh every 60s
    refetchInterval: 60_000,
  });
}
