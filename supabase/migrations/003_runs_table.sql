CREATE TABLE runs (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  started_at     TIMESTAMPTZ NOT NULL,
  ended_at       TIMESTAMPTZ,
  status         TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed', 'paused')),
  distance_m     INT DEFAULT 0,
  duration_s     INT DEFAULT 0,
  avg_pace_s_km  INT,
  elevation_m    FLOAT DEFAULT 0,
  calories       INT DEFAULT 0,
  route          GEOMETRY(LineString, 4326),
  bbox           GEOMETRY(Polygon, 4326),
  route_json     JSONB,
  zone_count     INT DEFAULT 0,
  km2_claimed    FLOAT DEFAULT 0,
  splits         JSONB DEFAULT '[]'::JSONB,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_runs_user ON runs(user_id);
CREATE INDEX idx_runs_route ON runs USING GIST(route);
CREATE INDEX idx_runs_status ON runs(status);
CREATE INDEX idx_runs_started ON runs(started_at DESC);

ALTER TABLE runs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all runs"
  ON runs FOR SELECT USING (true);

CREATE POLICY "Users can insert their own runs"
  ON runs FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own runs"
  ON runs FOR UPDATE USING (auth.uid() = user_id);
