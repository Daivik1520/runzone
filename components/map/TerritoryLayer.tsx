import { memo, useMemo } from 'react';
import { Polygon } from 'react-native-maps';
import { cellToPolygon } from '@/lib/territory';
import type { ZoneCell } from '@/types/territory.types';

interface TerritoryLayerProps {
  zones: ZoneCell[];
  currentUserId?: string;
  onZonePress?: (zone: ZoneCell) => void;
}

function TerritoryLayerInner({ zones, currentUserId, onZonePress }: TerritoryLayerProps) {
  const polygons = useMemo(() => {
    return zones.map((zone) => {
      const feature = cellToPolygon(zone.cellId);
      const coords = (feature.geometry as GeoJSON.Polygon).coordinates[0];
      const isOwn = zone.ownerId === currentUserId;

      return {
        zone,
        coordinates: coords.map(([lng, lat]) => ({
          latitude: lat,
          longitude: lng,
        })),
        fillColor: (zone.color || '#00E5CC') + (isOwn ? '60' : '40'),
        strokeColor: isOwn ? '#FFFFFF40' : (zone.color || '#00E5CC') + '80',
      };
    });
  }, [zones, currentUserId]);

  return (
    <>
      {polygons.map((p) => (
        <Polygon
          key={p.zone.cellId}
          coordinates={p.coordinates}
          fillColor={p.fillColor}
          strokeColor={p.strokeColor}
          strokeWidth={1}
          tappable
          onPress={() => onZonePress?.(p.zone)}
        />
      ))}
    </>
  );
}

export const TerritoryLayer = memo(TerritoryLayerInner);
