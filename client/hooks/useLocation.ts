import { useState, useEffect, useCallback } from "react";
import * as Location from "expo-location";
import { GeolocationState } from "@/lib/types";

const DEBOUNCE_MS = 3000;

export function useLocation() {
  const [state, setState] = useState<GeolocationState>({
    latitude: null,
    longitude: null,
    error: null,
    loading: true,
  });
  const [permission, setPermission] = useState<Location.PermissionStatus | null>(null);

  const requestPermission = useCallback(async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setPermission(status);
      return status === "granted";
    } catch (error) {
      console.error("Error requesting location permission:", error);
      return false;
    }
  }, []);

  const getCurrentLocation = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }));

    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      setState({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        error: null,
        loading: false,
      });
    } catch (error) {
      try {
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        setState({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          error: null,
          loading: false,
        });
      } catch (fallbackError) {
        setState((prev) => ({
          ...prev,
          loading: false,
          error: "Could not get your location. Please try again.",
        }));
      }
    }
  }, []);

  useEffect(() => {
    let subscription: Location.LocationSubscription | null = null;
    let lastUpdateTime = 0;

    const startWatching = async () => {
      const granted = await requestPermission();
      if (!granted) {
        setState((prev) => ({
          ...prev,
          loading: false,
          error: "Location permission denied",
        }));
        return;
      }

      await getCurrentLocation();

      subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          timeInterval: DEBOUNCE_MS,
          distanceInterval: 10,
        },
        (location) => {
          const now = Date.now();
          if (now - lastUpdateTime < DEBOUNCE_MS) return;
          lastUpdateTime = now;

          setState({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            error: null,
            loading: false,
          });
        }
      );
    };

    startWatching();

    return () => {
      if (subscription) {
        subscription.remove();
      }
    };
  }, [requestPermission, getCurrentLocation]);

  return {
    ...state,
    permission,
    requestPermission,
    refreshLocation: getCurrentLocation,
  };
}
