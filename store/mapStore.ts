import { create } from 'zustand';
import type { ZoneCell, ViewportBounds } from '@/types/territory.types';

interface MapState {
  viewport: ViewportBounds;
  zoom: number;
  zones: ZoneCell[];
  isLoadingZones: boolean;
  selectedZone: ZoneCell | null;
  showUserZonesOnly: boolean;

  setViewport: (bounds: ViewportBounds) => void;
  setZoom: (zoom: number) => void;
  setZones: (zones: ZoneCell[]) => void;
  setIsLoadingZones: (loading: boolean) => void;
  setSelectedZone: (zone: ZoneCell | null) => void;
  toggleUserZonesOnly: () => void;
  updateZoneOwner: (cellId: string, newOwnerId: string, newColor: string) => void;
}

export const useMapStore = create<MapState>((set, get) => ({
  viewport: { minLat: 0, maxLat: 0, minLng: 0, maxLng: 0 },
  zoom: 15,
  zones: [],
  isLoadingZones: false,
  selectedZone: null,
  showUserZonesOnly: false,

  setViewport: (viewport) => set({ viewport }),
  setZoom: (zoom) => set({ zoom }),
  setZones: (zones) => set({ zones }),
  setIsLoadingZones: (isLoadingZones) => set({ isLoadingZones }),
  setSelectedZone: (selectedZone) => set({ selectedZone }),
  toggleUserZonesOnly: () => set({ showUserZonesOnly: !get().showUserZonesOnly }),

  updateZoneOwner: (cellId, newOwnerId, newColor) => {
    const { zones } = get();
    set({
      zones: zones.map((z) =>
        z.cellId === cellId
          ? { ...z, ownerId: newOwnerId, color: newColor, stolenCount: z.stolenCount + 1 }
          : z
      ),
    });
  },
}));
