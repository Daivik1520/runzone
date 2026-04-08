export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string | null;
  zoneColor: string;
  totalKm2: number;
  totalDistanceM: number;
  totalRuns: number;
  streakDays: number;
  lastRunAt: string | null;
  clubId: string | null;
  onboarded: boolean;
}

export interface LeaderboardEntry {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  zoneColor: string;
  totalKm2: number;
  totalRuns: number;
  totalDistanceM: number;
  streakDays: number;
  clubId: string | null;
  rank: number;
  rankChange?: number;
}

export interface ClubInfo {
  id: string;
  name: string;
  description: string | null;
  avatarUrl: string | null;
  color: string;
  ownerId: string;
  memberCount: number;
  totalKm2: number;
  isPublic: boolean;
}
