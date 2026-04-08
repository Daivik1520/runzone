export interface Coordinate {
  latitude: number;
  longitude: number;
  altitude?: number;
  timestamp: number;
}

export interface RunSplit {
  km: number;
  paceSecondsPerKm: number;
  elapsedSeconds: number;
  distanceMeters: number;
}

export interface RunSummary {
  id: string;
  distanceM: number;
  durationS: number;
  avgPaceSecPerKm: number;
  elevationM: number;
  calories: number;
  zonesClaimed: number;
  zonesStolen: number;
  km2Claimed: number;
  splits: RunSplit[];
  route: [number, number][];
  badgesEarned: string[];
}

export type RunStatus = 'idle' | 'countdown' | 'active' | 'paused' | 'ended';
