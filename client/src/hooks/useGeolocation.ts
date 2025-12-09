import { useState, useEffect, useCallback } from "react";
import type { GeolocationState } from "@shared/schema";

const DEBOUNCE_MS = 3000;

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    latitude: null,
    longitude: null,
    error: null,
    loading: true,
  });

  const [watchId, setWatchId] = useState<number | null>(null);
  const [lastUpdate, setLastUpdate] = useState<number>(0);

  const updatePosition = useCallback((position: GeolocationPosition) => {
    const now = Date.now();
    if (now - lastUpdate < DEBOUNCE_MS) {
      return;
    }
    
    setLastUpdate(now);
    setState({
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      error: null,
      loading: false,
    });
  }, [lastUpdate]);

  const handleError = useCallback((error: GeolocationPositionError) => {
    let errorMessage = "Unable to get your location";
    
    switch (error.code) {
      case error.PERMISSION_DENIED:
        errorMessage = "Location permission denied. Please enable GPS in your browser settings.";
        break;
      case error.POSITION_UNAVAILABLE:
        errorMessage = "Location information unavailable. Please try again.";
        break;
      case error.TIMEOUT:
        errorMessage = "Location request timed out. Please try again.";
        break;
    }
    
    setState({
      latitude: null,
      longitude: null,
      error: errorMessage,
      loading: false,
    });
  }, []);

  const startWatching = useCallback(() => {
    if (!navigator.geolocation) {
      setState({
        latitude: null,
        longitude: null,
        error: "Geolocation is not supported by your browser",
        loading: false,
      });
      return;
    }

    setState(prev => ({ ...prev, loading: true }));

    // Get initial position
    navigator.geolocation.getCurrentPosition(updatePosition, handleError, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    });

    // Watch for position changes
    const id = navigator.geolocation.watchPosition(updatePosition, handleError, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: DEBOUNCE_MS,
    });

    setWatchId(id);
  }, [updatePosition, handleError]);

  const stopWatching = useCallback(() => {
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
    }
  }, [watchId]);

  const recenter = useCallback(() => {
    if (!navigator.geolocation) return;
    
    setState(prev => ({ ...prev, loading: true }));
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setState({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          error: null,
          loading: false,
        });
        setLastUpdate(Date.now());
      },
      handleError,
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  }, [handleError]);

  useEffect(() => {
    startWatching();
    return () => stopWatching();
  }, []);

  return {
    ...state,
    recenter,
    isTracking: watchId !== null,
  };
}
