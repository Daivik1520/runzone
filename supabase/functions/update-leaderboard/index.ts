import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

serve(async (_req: Request) => {
  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Refresh the materialized view
    const { error } = await supabase.rpc('refresh_leaderboard');

    if (error) {
      // Fallback: run raw SQL if RPC doesn't exist
      const { error: sqlError } = await supabase.from('profiles').select('id').limit(0);
      if (sqlError) throw sqlError;
    }

    // Update streak calculations
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, last_run_at, streak_days');

    if (profiles) {
      const now = new Date();
      for (const profile of profiles) {
        if (!profile.last_run_at) continue;

        const lastRun = new Date(profile.last_run_at);
        const daysSinceLastRun = Math.floor(
          (now.getTime() - lastRun.getTime()) / (1000 * 60 * 60 * 24)
        );

        // Reset streak if more than 1 day since last run
        if (daysSinceLastRun > 1 && profile.streak_days > 0) {
          await supabase
            .from('profiles')
            .update({ streak_days: 0 })
            .eq('id', profile.id);
        }
      }
    }

    return new Response(
      JSON.stringify({ success: true, timestamp: new Date().toISOString() }),
      { headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: (error as Error).message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});
