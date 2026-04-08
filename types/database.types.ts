export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string;
          display_name: string;
          avatar_url: string | null;
          bio: string | null;
          zone_color: string;
          total_km2: number;
          total_distance_m: number;
          total_runs: number;
          streak_days: number;
          last_run_at: string | null;
          club_id: string | null;
          onboarded: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          username: string;
          display_name: string;
          avatar_url?: string | null;
          bio?: string | null;
          zone_color?: string;
          total_km2?: number;
          total_distance_m?: number;
          total_runs?: number;
          streak_days?: number;
          last_run_at?: string | null;
          club_id?: string | null;
          onboarded?: boolean;
        };
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
      };
      runs: {
        Row: {
          id: string;
          user_id: string;
          started_at: string;
          ended_at: string | null;
          status: 'active' | 'completed' | 'paused';
          distance_m: number;
          duration_s: number;
          avg_pace_s_km: number | null;
          elevation_m: number;
          calories: number;
          route_json: Json | null;
          zone_count: number;
          km2_claimed: number;
          splits: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          started_at: string;
          ended_at?: string | null;
          status?: 'active' | 'completed' | 'paused';
          distance_m?: number;
          duration_s?: number;
          avg_pace_s_km?: number | null;
          elevation_m?: number;
          calories?: number;
          route_json?: Json | null;
          zone_count?: number;
          km2_claimed?: number;
          splits?: Json;
        };
        Update: Partial<Database['public']['Tables']['runs']['Insert']>;
      };
      zones: {
        Row: {
          id: string;
          cell_id: string;
          owner_id: string | null;
          run_id: string | null;
          claimed_at: string;
          stolen_count: number;
          color: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          cell_id: string;
          owner_id?: string | null;
          run_id?: string | null;
          color?: string | null;
        };
        Update: Partial<Database['public']['Tables']['zones']['Insert']>;
      };
      clubs: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          avatar_url: string | null;
          color: string;
          owner_id: string;
          member_count: number;
          total_km2: number;
          is_public: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          avatar_url?: string | null;
          color: string;
          owner_id: string;
          is_public?: boolean;
        };
        Update: Partial<Database['public']['Tables']['clubs']['Insert']>;
      };
      takeovers: {
        Row: {
          id: string;
          challenger_id: string;
          defender_id: string;
          zone_id: string;
          status: 'pending' | 'active' | 'completed' | 'expired';
          challenger_cells: number;
          defender_cells: number;
          winner_id: string | null;
          expires_at: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          challenger_id: string;
          defender_id: string;
          zone_id: string;
          status?: 'pending' | 'active' | 'completed' | 'expired';
          expires_at: string;
        };
        Update: Partial<Database['public']['Tables']['takeovers']['Insert']>;
      };
      activities: {
        Row: {
          id: string;
          user_id: string;
          type: 'run' | 'zone_stolen' | 'takeover_won' | 'badge_earned' | 'club_joined';
          run_id: string | null;
          data: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: 'run' | 'zone_stolen' | 'takeover_won' | 'badge_earned' | 'club_joined';
          run_id?: string | null;
          data?: Json;
        };
        Update: Partial<Database['public']['Tables']['activities']['Insert']>;
      };
      badges: {
        Row: {
          id: string;
          name: string;
          description: string;
          icon: string;
          category: 'distance' | 'territory' | 'streak' | 'social' | 'special';
        };
        Insert: {
          id: string;
          name: string;
          description: string;
          icon: string;
          category: 'distance' | 'territory' | 'streak' | 'social' | 'special';
        };
        Update: Partial<Database['public']['Tables']['badges']['Insert']>;
      };
      user_badges: {
        Row: {
          id: string;
          user_id: string;
          badge_id: string;
          earned_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          badge_id: string;
        };
        Update: Partial<Database['public']['Tables']['user_badges']['Insert']>;
      };
    };
    Functions: {
      upsert_zone: {
        Args: {
          p_cell_id: string;
          p_owner_id: string;
          p_run_id: string;
          p_color: string;
          p_geometry?: Json;
        };
        Returns: { was_stolen: boolean; previous_owner: string | null }[];
      };
      get_zones_in_viewport: {
        Args: {
          min_lng: number;
          min_lat: number;
          max_lng: number;
          max_lat: number;
          max_zones?: number;
        };
        Returns: {
          id: string;
          cell_id: string;
          owner_id: string;
          color: string;
          stolen_count: number;
          centroid_lng: number;
          centroid_lat: number;
        }[];
      };
    };
  };
}
