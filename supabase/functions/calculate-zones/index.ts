import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const H3_RESOLUTION = 10;

// Inline H3 logic for Deno (h3-js import)
// In production, use: import { latLngToCell, gridPathCells, cellArea } from 'https://esm.sh/h3-js@4';

interface RequestBody {
  run_id: string;
  user_id: string;
  coords: [number, number][];
  color: string;
}

serve(async (req: Request) => {
  try {
    const { run_id, user_id, coords, color }: RequestBody = await req.json();

    if (!run_id || !user_id || !coords || coords.length < 2) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: run_id, user_id, coords' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Import h3-js dynamically
    const h3 = await import('https://esm.sh/h3-js@4');

    // Convert route to H3 cells
    const cells = new Set<string>();
    for (let i = 0; i < coords.length - 1; i++) {
      const startCell = h3.latLngToCell(coords[i][0], coords[i][1], H3_RESOLUTION);
      const endCell = h3.latLngToCell(coords[i + 1][0], coords[i + 1][1], H3_RESOLUTION);

      if (startCell === endCell) {
        cells.add(startCell);
        continue;
      }

      try {
        const lineCells = h3.gridPathCells(startCell, endCell);
        lineCells.forEach((c: string) => cells.add(c));
      } catch {
        cells.add(startCell);
        cells.add(endCell);
      }
    }

    // Add last point
    const lastCoord = coords[coords.length - 1];
    cells.add(h3.latLngToCell(lastCoord[0], lastCoord[1], H3_RESOLUTION));

    const cellArray = Array.from(cells);
    const km2 = cellArray.length * h3.cellArea(H3_RESOLUTION, 'km2');

    // Upsert zones
    let zonesStolen = 0;
    for (const cellId of cellArray) {
      const { data } = await supabase.rpc('upsert_zone', {
        p_cell_id: cellId,
        p_owner_id: user_id,
        p_run_id: run_id,
        p_color: color,
      });

      if (data && data.length > 0 && data[0].was_stolen) {
        zonesStolen++;

        // Create activity for the defender
        if (data[0].previous_owner) {
          await supabase.from('activities').insert({
            user_id: data[0].previous_owner,
            type: 'zone_stolen',
            data: { stolen_by: user_id, cell_id: cellId },
          });
        }
      }
    }

    // Update run record
    await supabase
      .from('runs')
      .update({
        zone_count: cellArray.length,
        km2_claimed: km2,
      })
      .eq('id', run_id);

    // Recalculate user's total km2
    const { count: totalZones } = await supabase
      .from('zones')
      .select('*', { count: 'exact', head: true })
      .eq('owner_id', user_id);

    const totalKm2 = (totalZones ?? 0) * h3.cellArea(H3_RESOLUTION, 'km2');

    await supabase
      .from('profiles')
      .update({
        total_km2: totalKm2,
      })
      .eq('id', user_id);

    // Broadcast real-time event
    await supabase.channel('zone-updates').send({
      type: 'broadcast',
      event: 'zones_claimed',
      payload: {
        user_id,
        run_id,
        cells_claimed: cellArray.length,
        zones_stolen: zonesStolen,
      },
    });

    return new Response(
      JSON.stringify({
        cells_claimed: cellArray.length,
        km2,
        zones_stolen: zonesStolen,
      }),
      { headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: (error as Error).message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});
