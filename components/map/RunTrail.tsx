import { memo, useMemo } from 'react';
import { Polyline } from 'react-native-maps';
import { COLORS } from '@/lib/constants';

interface RunTrailProps {
  coordinates: [number, number][];
  color?: string;
  strokeWidth?: number;
}

function RunTrailInner({ coordinates, color = COLORS.primary, strokeWidth = 4 }: RunTrailProps) {
  const mapCoords = useMemo(
    () =>
      coordinates.map(([lat, lng]) => ({
        latitude: lat,
        longitude: lng,
      })),
    [coordinates]
  );

  if (mapCoords.length < 2) return null;

  return (
    <>
      {/* Glow effect - wider, semi-transparent line behind */}
      <Polyline
        coordinates={mapCoords}
        strokeColor={color + '40'}
        strokeWidth={strokeWidth + 6}
      />
      {/* Main trail */}
      <Polyline
        coordinates={mapCoords}
        strokeColor={color}
        strokeWidth={strokeWidth}
        lineCap="round"
        lineJoin="round"
      />
    </>
  );
}

export const RunTrail = memo(RunTrailInner);
