import { useCallback, useRef, useEffect } from 'react';
import { useRunStore } from '@/store/runStore';
import { useGPS } from './useGPS';
import { supabase } from '@/lib/supabase';
import { useUserStore } from '@/store/userStore';
import * as Haptics from 'expo-haptics';
import type { RunSummary } from '@/types/run.types';

export function useRunSession() {
  const {
    status,
    coords,
    distanceM,
    currentPaceSecPerKm,
    claimedCells,
    splits,
    startTime,
    totalPausedMs,
    startCountdown,
    startRun,
    pauseRun,
    resumeRun,
    addCoord,
    endRun,
    reset,
  } = useRunStore();

  const profile = useUserStore((s) => s.profile);
  const countdownRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevCellCountRef = useRef(0);

  const handleGPSUpdate = useCallback(
    (coord: [number, number]) => {
      if (status === 'active') {
        addCoord(coord);
      }
    },
    [status, addCoord]
  );

  const { hasPermission, currentLocation, requestPermissions } = useGPS({
    enabled: status === 'active' || status === 'countdown',
    highAccuracy: status === 'active',
    onUpdate: handleGPSUpdate,
  });

  // Haptic feedback on new cell claimed
  useEffect(() => {
    const currentCount = claimedCells.size;
    if (currentCount > prevCellCountRef.current && prevCellCountRef.current > 0) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    prevCellCountRef.current = currentCount;
  }, [claimedCells.size]);

  const initiateRun = useCallback(async () => {
    const granted = await requestPermissions();
    if (!granted) return;

    startCountdown();

    // 3-2-1 countdown
    countdownRef.current = setTimeout(() => {
      startRun();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }, 3000);
  }, [requestPermissions, startCountdown, startRun]);

  const finishRun = useCallback(async (): Promise<RunSummary | null> => {
    if (!profile) return null;

    const summary = endRun();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    // Save run to Supabase
    const { data: runData, error: runError } = await supabase
      .from('runs')
      .insert({
        user_id: profile.id,
        started_at: new Date(startTime ?? Date.now()).toISOString(),
        ended_at: new Date().toISOString(),
        status: 'completed',
        distance_m: summary.distanceM,
        duration_s: summary.durationS,
        avg_pace_s_km: summary.avgPaceSecPerKm,
        elevation_m: summary.elevationM,
        calories: summary.calories,
        route_json: summary.route.map(([lat, lng]) => ({ lat, lng })),
        zone_count: summary.zonesClaimed,
        km2_claimed: summary.km2Claimed,
        splits: summary.splits,
      })
      .select('id')
      .single();

    if (runData && !runError) {
      summary.id = runData.id;

      // Call edge function to process zones
      const { data: zoneResult } = await supabase.functions.invoke('calculate-zones', {
        body: {
          run_id: runData.id,
          user_id: profile.id,
          coords: summary.route,
          color: profile.zoneColor,
        },
      });

      if (zoneResult) {
        summary.zonesStolen = zoneResult.zones_stolen ?? 0;
      }

      // Create activity
      await supabase.from('activities').insert({
        user_id: profile.id,
        type: 'run',
        run_id: runData.id,
        data: {
          distance_m: summary.distanceM,
          duration_s: summary.durationS,
          zones_claimed: summary.zonesClaimed,
          km2_claimed: summary.km2Claimed,
        },
      });
    }

    return summary;
  }, [profile, endRun, startTime]);

  const cancelCountdown = useCallback(() => {
    if (countdownRef.current) {
      clearTimeout(countdownRef.current);
      countdownRef.current = null;
    }
    reset();
  }, [reset]);

  const elapsedSeconds = (() => {
    if (!startTime) return 0;
    const now = Date.now();
    const paused = status === 'paused' && useRunStore.getState().pauseStartTime
      ? now - useRunStore.getState().pauseStartTime!
      : 0;
    return Math.floor((now - startTime - totalPausedMs - paused) / 1000);
  })();

  return {
    status,
    coords,
    distanceM,
    currentPaceSecPerKm,
    claimedCellCount: claimedCells.size,
    splits,
    elapsedSeconds,
    hasPermission,
    currentLocation,
    initiateRun,
    pauseRun,
    resumeRun,
    finishRun,
    cancelCountdown,
    reset,
  };
}
