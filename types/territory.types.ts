export interface ZoneCell {
  id: string;
  cellId: string;
  ownerId: string | null;
  color: string;
  stolenCount: number;
  centroidLng: number;
  centroidLat: number;
}

export interface TakeoverState {
  id: string;
  challengerId: string;
  defenderId: string;
  zoneId: string;
  status: 'pending' | 'active' | 'completed' | 'expired';
  challengerCells: number;
  defenderCells: number;
  winnerId: string | null;
  expiresAt: string;
}

export interface ViewportBounds {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}
