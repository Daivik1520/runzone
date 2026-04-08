import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import type { UserProfile } from '@/types/user.types';
import type { Session } from '@supabase/supabase-js';

interface UserState {
  session: Session | null;
  profile: UserProfile | null;
  isLoading: boolean;

  setSession: (session: Session | null) => void;
  fetchProfile: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  signOut: () => Promise<void>;
}

export const useUserStore = create<UserState>((set, get) => ({
  session: null,
  profile: null,
  isLoading: true,

  setSession: (session) => {
    set({ session });
    if (session) {
      get().fetchProfile();
    } else {
      set({ profile: null, isLoading: false });
    }
  },

  fetchProfile: async () => {
    const { session } = get();
    if (!session) return;

    set({ isLoading: true });
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .single();

    if (data && !error) {
      set({
        profile: {
          id: data.id,
          username: data.username,
          displayName: data.display_name,
          avatarUrl: data.avatar_url,
          bio: data.bio,
          zoneColor: data.zone_color,
          totalKm2: data.total_km2,
          totalDistanceM: data.total_distance_m,
          totalRuns: data.total_runs,
          streakDays: data.streak_days,
          lastRunAt: data.last_run_at,
          clubId: data.club_id,
          onboarded: data.onboarded,
        },
        isLoading: false,
      });
    } else {
      set({ isLoading: false });
    }
  },

  updateProfile: async (updates) => {
    const { session, profile } = get();
    if (!session || !profile) return;

    const dbUpdates: Record<string, unknown> = {};
    if (updates.displayName !== undefined) dbUpdates.display_name = updates.displayName;
    if (updates.username !== undefined) dbUpdates.username = updates.username;
    if (updates.avatarUrl !== undefined) dbUpdates.avatar_url = updates.avatarUrl;
    if (updates.bio !== undefined) dbUpdates.bio = updates.bio;
    if (updates.zoneColor !== undefined) dbUpdates.zone_color = updates.zoneColor;
    if (updates.onboarded !== undefined) dbUpdates.onboarded = updates.onboarded;

    const { error } = await supabase
      .from('profiles')
      .update(dbUpdates)
      .eq('id', session.user.id);

    if (!error) {
      set({ profile: { ...profile, ...updates } });
    }
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({ session: null, profile: null });
  },
}));
