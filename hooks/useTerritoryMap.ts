import { useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { useMapStore } from '@/store/mapStore';
import { useUserStore } from '@/store/userStore';
import { MAP_DEBOUNCE_MS } from '@/lib/constants';
import type { ViewportBounds, ZoneCell } from '@/types/territory.types';

export function useTerritoryMap() {
  const {
    viewport,
    zones,
    isLoadingZones,
    selectedZone,
    showUserZonesOnly,
    setViewport,
    setZoom,
    setZones,
    setIsLoadingZones,
    setSelectedZone,
    updateZoneOwner,
  } = useMapStore();

  const profile = useUserStore((s) => s.profile);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchZones = useCallback(
    async (bounds: ViewportBounds) => {
      setIsLoadingZones(true);

      const { data, error } = await supabase.rpc('get_zones_in_viewport', {
        min_lng: bounds.minLng,
        min_lat: bounds.minLat,
        max_lng: bounds.maxLng,
        max_lat: bounds.maxLat,
        max_zones: 2000,
      });

      if (data && !error) {
        const zoneCells: ZoneCell[] = data.map((z) => ({
          id: z.id,
          cellId: z.cell_id,
          ownerId: z.owner_id,
          color: z.color ?? '#00E5CC',
          stolenCount: z.stolen_count,
          centroidLng: z.centroid_lng,
          centroidLat: z.centroid_lat,
        }));
        setZones(zoneCells);
      }

      setIsLoadingZones(false);
    },
    [setZones, setIsLoadingZones]
  );

  const onViewportChange = useCallback(
    (bounds: ViewportBounds, zoom: number) => {
      setViewport(bounds);
      setZoom(zoom);

      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        fetchZones(bounds);
      }, MAP_DEBOUNCE_MS);
    },
    [fetchZones, setViewport, setZoom]
  );

  // Subscribe to real-time zone updates
  useEffect(() => {
    if (!profile) return;

    const channel = supabase
      .channel('zone-updates')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'zones',
        },
        (payload) => {
          const updated = payload.new as {
            cell_id: string;
            owner_id: string;
            color: string;
          };
          updateZoneOwner(updated.cell_id, updated.owner_id, updated.color ?? '#00E5CC');
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [profile, updateZoneOwner]);

  const displayZones = showUserZonesOnly
    ? zones.filter((z) => z.ownerId === profile?.id)
    : zones;

  return {
    zones: displayZones,
    isLoadingZones,
    selectedZone,
    onViewportChange,
    setSelectedZone,
    fetchZones,
  };
}
