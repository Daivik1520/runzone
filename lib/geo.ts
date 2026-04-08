export function haversineDistance(
  [lat1, lon1]: [number, number],
  [lat2, lon2]: [number, number]
): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function smoothGPSPath(
  coords: [number, number][],
  minDist = 5
): [number, number][] {
  if (coords.length === 0) return [];
  const result: [number, number][] = [coords[0]];
  for (let i = 1; i < coords.length; i++) {
    if (haversineDistance(result[result.length - 1], coords[i]) >= minDist) {
      result.push(coords[i]);
    }
  }
  return result;
}

export function calculatePace(distanceM: number, durationS: number): number {
  if (distanceM === 0) return 0;
  return Math.round((durationS / distanceM) * 1000);
}

export function formatPace(secPerKm: number): string {
  if (secPerKm === 0) return '--:-- /km';
  const min = Math.floor(secPerKm / 60);
  const sec = secPerKm % 60;
  return `${min}:${sec.toString().padStart(2, '0')} /km`;
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)}m`;
  return `${(meters / 1000).toFixed(2)}km`;
}

export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) {
    return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function estimateCalories(distanceM: number, durationS: number): number {
  // Rough estimate: ~60 cal per km for average runner
  const km = distanceM / 1000;
  return Math.round(km * 60);
}

export function getBoundingBox(
  coords: [number, number][]
): { minLat: number; maxLat: number; minLng: number; maxLng: number } {
  let minLat = Infinity,
    maxLat = -Infinity,
    minLng = Infinity,
    maxLng = -Infinity;
  for (const [lat, lng] of coords) {
    minLat = Math.min(minLat, lat);
    maxLat = Math.max(maxLat, lat);
    minLng = Math.min(minLng, lng);
    maxLng = Math.max(maxLng, lng);
  }
  return { minLat, maxLat, minLng, maxLng };
}
