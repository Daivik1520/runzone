CREATE TABLE zones (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cell_id      TEXT NOT NULL UNIQUE,
  owner_id     UUID REFERENCES profiles(id) ON DELETE SET NULL,
  run_id       UUID REFERENCES runs(id) ON DELETE SET NULL,
  claimed_at   TIMESTAMPTZ DEFAULT NOW(),
  stolen_count INT DEFAULT 0,
  geometry     GEOMETRY(Polygon, 4326),
  centroid     GEOMETRY(Point, 4326),
  color        TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_zones_owner ON zones(owner_id);
CREATE INDEX idx_zones_geom ON zones USING GIST(geometry);
CREATE INDEX idx_zones_centroid ON zones USING GIST(centroid);
CREATE INDEX idx_zones_cell ON zones(cell_id);

CREATE TRIGGER zones_updated_at
  BEFORE UPDATE ON zones
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE zones ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Zones are viewable by everyone"
  ON zones FOR SELECT USING (true);

CREATE POLICY "Zones writable via service role only"
  ON zones FOR ALL USING (auth.role() = 'service_role');

-- Upsert zone function (called by edge function)
CREATE OR REPLACE FUNCTION upsert_zone(
  p_cell_id TEXT,
  p_owner_id UUID,
  p_run_id UUID,
  p_color TEXT,
  p_geometry JSONB DEFAULT NULL
) RETURNS TABLE(was_stolen BOOLEAN, previous_owner UUID) AS $$
DECLARE
  v_previous_owner UUID;
  v_was_stolen BOOLEAN := FALSE;
BEGIN
  SELECT owner_id INTO v_previous_owner FROM zones WHERE cell_id = p_cell_id;

  IF v_previous_owner IS NOT NULL AND v_previous_owner != p_owner_id THEN
    v_was_stolen := TRUE;
  END IF;

  INSERT INTO zones (cell_id, owner_id, run_id, color, claimed_at)
  VALUES (p_cell_id, p_owner_id, p_run_id, p_color, NOW())
  ON CONFLICT (cell_id) DO UPDATE
    SET owner_id = p_owner_id,
        run_id = p_run_id,
        color = p_color,
        stolen_count = CASE
          WHEN zones.owner_id != p_owner_id THEN zones.stolen_count + 1
          ELSE zones.stolen_count
        END,
        claimed_at = NOW(),
        updated_at = NOW()
    WHERE zones.owner_id != p_owner_id OR zones.owner_id IS NULL;

  RETURN QUERY SELECT v_was_stolen, v_previous_owner;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get zones within viewport
CREATE OR REPLACE FUNCTION get_zones_in_viewport(
  min_lng FLOAT,
  min_lat FLOAT,
  max_lng FLOAT,
  max_lat FLOAT,
  max_zones INT DEFAULT 2000
) RETURNS TABLE(
  id UUID,
  cell_id TEXT,
  owner_id UUID,
  color TEXT,
  stolen_count INT,
  centroid_lng FLOAT,
  centroid_lat FLOAT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    z.id,
    z.cell_id,
    z.owner_id,
    z.color,
    z.stolen_count,
    ST_X(z.centroid)::FLOAT AS centroid_lng,
    ST_Y(z.centroid)::FLOAT AS centroid_lat
  FROM zones z
  WHERE ST_Within(
    z.centroid,
    ST_MakeEnvelope(min_lng, min_lat, max_lng, max_lat, 4326)
  )
  LIMIT max_zones;
END;
$$ LANGUAGE plpgsql STABLE;
