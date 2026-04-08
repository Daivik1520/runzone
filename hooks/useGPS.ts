import { useEffect, useRef, useCallback, useState } from 'react';
import * as Location from 'expo-location';
import { GPS_UPDATE_INTERVAL_MS, GPS_DISTANCE_INTERVAL_M } from '@/lib/constants';

interface UseGPSOptions {
  enabled?: boolean;
  highAccuracy?: boolean;
  onUpdate?: (coord: [number, number], altitude?: number) => void;
}

export function useGPS({ enabled = false, highAccuracy = true, onUpdate }: UseGPSOptions) {
  const subscriptionRef = useRef<Location.LocationSubscription | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [currentLocation, setCurrentLocation] = useState<[number, number] | null>(null);

  const requestPermissions = useCallback(async () => {
    const { status: foreground } = await Location.requestForegroundPermissionsAsync();
    if (foreground !== 'granted') {
      setHasPermission(false);
      return false;
    }

    const { status: background } = await Location.requestBackgroundPermissionsAsync();
    setHasPermission(true);
    return foreground === 'granted';
  }, []);

  useEffect(() => {
    if (!enabled) {
      subscriptionRef.current?.remove();
      subscriptionRef.current = null;
      return;
    }

    let mounted = true;

    const startWatching = async () => {
      const granted = await requestPermissions();
      if (!granted || !mounted) return;

      const sub = await Location.watchPositionAsync(
        {
          accuracy: highAccuracy
            ? Location.Accuracy.BestForNavigation
            : Location.Accuracy.Balanced,
          timeInterval: GPS_UPDATE_INTERVAL_MS,
          distanceInterval: GPS_DISTANCE_INTERVAL_M,
        },
        (location) => {
          if (!mounted) return;
          const coord: [number, number] = [
            location.coords.latitude,
            location.coords.longitude,
          ];
          setCurrentLocation(coord);
          onUpdate?.(coord, location.coords.altitude ?? undefined);
        }
      );

      subscriptionRef.current = sub;
    };

    startWatching();

    return () => {
      mounted = false;
      subscriptionRef.current?.remove();
      subscriptionRef.current = null;
    };
  }, [enabled, highAccuracy, onUpdate, requestPermissions]);

  return {
    hasPermission,
    currentLocation,
    requestPermissions,
  };
}
