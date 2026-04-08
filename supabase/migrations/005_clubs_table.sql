CREATE TABLE clubs (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name         TEXT UNIQUE NOT NULL CHECK (length(name) BETWEEN 2 AND 30),
  description  TEXT,
  avatar_url   TEXT,
  color        TEXT NOT NULL DEFAULT '#00E5CC',
  owner_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  member_count INT DEFAULT 1,
  total_km2    FLOAT DEFAULT 0,
  is_public    BOOLEAN DEFAULT TRUE,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER clubs_updated_at
  BEFORE UPDATE ON clubs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Add FK from profiles to clubs now that clubs exists
ALTER TABLE profiles
  ADD CONSTRAINT fk_profiles_club
  FOREIGN KEY (club_id) REFERENCES clubs(id) ON DELETE SET NULL;

ALTER TABLE clubs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Clubs are viewable by everyone"
  ON clubs FOR SELECT USING (true);

CREATE POLICY "Authenticated users can create clubs"
  ON clubs FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Club owners can update their club"
  ON clubs FOR UPDATE USING (auth.uid() = owner_id);

CREATE POLICY "Club owners can delete their club"
  ON clubs FOR DELETE USING (auth.uid() = owner_id);

-- Takeovers table
CREATE TABLE takeovers (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  challenger_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  defender_id   UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  zone_id       UUID NOT NULL REFERENCES zones(id) ON DELETE CASCADE,
  status        TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'completed', 'expired')),
  challenger_cells INT DEFAULT 0,
  defender_cells   INT DEFAULT 0,
  winner_id     UUID REFERENCES profiles(id),
  expires_at    TIMESTAMPTZ NOT NULL,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER takeovers_updated_at
  BEFORE UPDATE ON takeovers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE takeovers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Takeovers viewable by participants"
  ON takeovers FOR SELECT USING (
    auth.uid() = challenger_id OR auth.uid() = defender_id
  );

CREATE POLICY "Authenticated users can create takeovers"
  ON takeovers FOR INSERT WITH CHECK (auth.uid() = challenger_id);

-- Activity feed table
CREATE TABLE activities (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type       TEXT NOT NULL CHECK (type IN ('run', 'zone_stolen', 'takeover_won', 'badge_earned', 'club_joined')),
  run_id     UUID REFERENCES runs(id) ON DELETE SET NULL,
  data       JSONB DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_activities_user ON activities(user_id);
CREATE INDEX idx_activities_created ON activities(created_at DESC);

ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Activities are viewable by everyone"
  ON activities FOR SELECT USING (true);

CREATE POLICY "System can insert activities"
  ON activities FOR INSERT WITH CHECK (auth.uid() = user_id OR auth.role() = 'service_role');

-- Badges table
CREATE TABLE badges (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  description TEXT NOT NULL,
  icon        TEXT NOT NULL,
  category    TEXT NOT NULL CHECK (category IN ('distance', 'territory', 'streak', 'social', 'special'))
);

CREATE TABLE user_badges (
  id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id   UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  badge_id  TEXT NOT NULL REFERENCES badges(id),
  earned_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, badge_id)
);

ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "User badges viewable by everyone"
  ON user_badges FOR SELECT USING (true);

-- Seed badges
INSERT INTO badges (id, name, description, icon, category) VALUES
  ('first_run', 'First Steps', 'Complete your first run', '🏃', 'distance'),
  ('5k_runner', '5K Runner', 'Run 5 kilometers in a single run', '🎯', 'distance'),
  ('10k_runner', '10K Runner', 'Run 10 kilometers in a single run', '🚀', 'distance'),
  ('half_marathon', 'Half Marathoner', 'Run 21.1 kilometers in a single run', '🏅', 'distance'),
  ('marathon', 'Marathoner', 'Run 42.2 kilometers in a single run', '🏆', 'distance'),
  ('first_zone', 'Territory Starter', 'Claim your first zone', '🗺️', 'territory'),
  ('zone_10', 'Zone Hunter', 'Own 10 zones simultaneously', '🎯', 'territory'),
  ('zone_50', 'Zone Commander', 'Own 50 zones simultaneously', '⚔️', 'territory'),
  ('zone_100', 'Zone Warlord', 'Own 100 zones simultaneously', '👑', 'territory'),
  ('first_steal', 'Territory Thief', 'Steal a zone from another runner', '🏴‍☠️', 'territory'),
  ('streak_3', 'Getting Started', 'Maintain a 3-day running streak', '🔥', 'streak'),
  ('streak_7', 'Week Warrior', 'Maintain a 7-day running streak', '💪', 'streak'),
  ('streak_30', 'Monthly Machine', 'Maintain a 30-day running streak', '⭐', 'streak'),
  ('streak_100', 'Centurion', 'Maintain a 100-day running streak', '💎', 'streak'),
  ('club_member', 'Team Player', 'Join a club', '🤝', 'social'),
  ('club_founder', 'Club Founder', 'Create a club', '🏛️', 'social'),
  ('takeover_win', 'Takeover Champion', 'Win a head-to-head takeover', '⚡', 'social');

-- Leaderboard materialized view
CREATE MATERIALIZED VIEW leaderboard_global AS
SELECT
  p.id,
  p.username,
  p.display_name,
  p.avatar_url,
  p.zone_color,
  p.total_km2,
  p.total_runs,
  p.total_distance_m,
  p.streak_days,
  p.club_id,
  ROW_NUMBER() OVER (ORDER BY p.total_km2 DESC) AS rank
FROM profiles p
WHERE p.total_km2 > 0
ORDER BY p.total_km2 DESC;

CREATE UNIQUE INDEX idx_leaderboard_global_id ON leaderboard_global(id);
