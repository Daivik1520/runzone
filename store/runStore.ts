import { create } from 'zustand';
import { haversineDistance, calculatePace, estimateCalories, smoothGPSPath } from '@/lib/geo';
import { routeToCells, cellsToKm2 } from '@/lib/territory';
import type { RunStatus, RunSplit, RunSummary } from '@/types/run.types';

interface RunState {
  status: RunStatus;
  startTime: number | null;
  pauseStartTime: number | null;
  totalPausedMs: number;
  coords: [number, number][];
  claimedCells: Set<string>;
  distanceM: number;
  currentPaceSecPerKm: number;
  splits: RunSplit[];
  lastSplitDistanceM: number;

  startCountdown: () => void;
  startRun: () => void;
  pauseRun: () => void;
  resumeRun: () => void;
  addCoord: (coord: [number, number]) => void;
  endRun: () => RunSummary;
  reset: () => void;
}

const initialState = {
  status: 'idle' as RunStatus,
  startTime: null as number | null,
  pauseStartTime: null as number | null,
  totalPausedMs: 0,
  coords: [] as [number, number][],
  claimedCells: new Set<string>(),
  distanceM: 0,
  currentPaceSecPerKm: 0,
  splits: [] as RunSplit[],
  lastSplitDistanceM: 0,
};

export const useRunStore = create<RunState>((set, get) => ({
  ...initialState,

  startCountdown: () => set({ status: 'countdown' }),

  startRun: () =>
    set({
      status: 'active',
      startTime: Date.now(),
      coords: [],
      claimedCells: new Set(),
      distanceM: 0,
      totalPausedMs: 0,
      splits: [],
      lastSplitDistanceM: 0,
    }),

  pauseRun: () =>
    set({ status: 'paused', pauseStartTime: Date.now() }),

  resumeRun: () => {
    const { pauseStartTime, totalPausedMs } = get();
    const pausedDuration = pauseStartTime ? Date.now() - pauseStartTime : 0;
    set({
      status: 'active',
      pauseStartTime: null,
      totalPausedMs: totalPausedMs + pausedDuration,
    });
  },

  addCoord: (coord) => {
    const { coords, distanceM, startTime, totalPausedMs, splits, lastSplitDistanceM, claimedCells } = get();

    let newDistance = distanceM;
    if (coords.length > 0) {
      const prev = coords[coords.length - 1];
      const segmentDist = haversineDistance(prev, coord);
      if (segmentDist < 2) return; // ignore jitter
      newDistance += segmentDist;
    }

    const newCoords = [...coords, coord];

    // Calculate current pace (rolling 30-second window)
    const elapsedMs = Date.now() - (startTime ?? Date.now()) - totalPausedMs;
    const elapsedS = Math.floor(elapsedMs / 1000);
    const pace = calculatePace(newDistance, elapsedS);

    // Check for km split
    const newSplits = [...splits];
    const currentKm = Math.floor(newDistance / 1000);
    const lastKm = Math.floor(lastSplitDistanceM / 1000);
    let newLastSplitDistance = lastSplitDistanceM;

    if (currentKm > lastKm && currentKm > 0) {
      newSplits.push({
        km: currentKm,
        paceSecondsPerKm: calculatePace(newDistance - lastSplitDistanceM, elapsedS - (splits.length > 0 ? splits[splits.length - 1].elapsedSeconds : 0)),
        elapsedSeconds: elapsedS,
        distanceMeters: newDistance,
      });
      newLastSplitDistance = newDistance;
    }

    // Calculate new cells from the latest segment
    const newCells = new Set(claimedCells);
    if (newCoords.length >= 2) {
      const lastTwo = newCoords.slice(-2) as [number, number][];
      const segmentCells = routeToCells(lastTwo);
      segmentCells.forEach((c) => newCells.add(c));
    }

    set({
      coords: newCoords,
      distanceM: newDistance,
      currentPaceSecPerKm: pace,
      splits: newSplits,
      lastSplitDistanceM: newLastSplitDistance,
      claimedCells: newCells,
    });
  },

  endRun: () => {
    const { coords, distanceM, startTime, totalPausedMs, splits, claimedCells } = get();
    const elapsedMs = Date.now() - (startTime ?? Date.now()) - totalPausedMs;
    const durationS = Math.floor(elapsedMs / 1000);
    const smoothCoords = smoothGPSPath(coords);
    const allCells = routeToCells(smoothCoords);
    const km2 = cellsToKm2(allCells);

    set({ status: 'ended' });

    return {
      id: '',
      distanceM: Math.round(distanceM),
      durationS,
      avgPaceSecPerKm: calculatePace(distanceM, durationS),
      elevationM: 0,
      calories: estimateCalories(distanceM, durationS),
      zonesClaimed: allCells.length,
      zonesStolen: 0,
      km2Claimed: km2,
      splits,
      route: smoothCoords,
      badgesEarned: [],
    };
  },

  reset: () => set({ ...initialState, claimedCells: new Set() }),
}));
