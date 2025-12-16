import { useState, useEffect, useCallback, useRef } from "react";
import type { GeolocationState } from "@shared/schema";

const DEBOUNCE_MS = 3000;
const HIGH_ACCURACY_TIMEOUT = 15000;
const LOW_ACCURACY_TIMEOUT = 30000;

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    latitude: null,
    longitude: null,
    error: null,
    loading: true,
  });

  const [watchId, setWatchId] = useState<number | null>(null);
  const lastUpdateRef = useRef<number>(0);
  const retryCountRef = useRef<number>(0);

  const updatePosition = useCallback((position: GeolocationPosition) => {
    const now = Date.now();
    if (now - lastUpdateRef.current < DEBOUNCE_MS) {
      return;
    }
    
    lastUpdateRef.current = now;
    retryCountRef.current = 0;
    setState({
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      error: null,
      loading: false,
    });
  }, []);

  const handleError = useCallback((error: GeolocationPositionError, useHighAccuracy: boolean = true) => {
    // If high accuracy failed with timeout, try low accuracy
    if (error.code === error.TIMEOUT && useHighAccuracy && retryCountRef.current < 2) {
      retryCountRef.current++;
      console.log("High accuracy timed out, trying low accuracy...");
      navigator.geolocation.getCurrentPosition(
        updatePosition,
        (err) => handleError(err, false),
        {
          enableHighAccuracy: false,
          timeout: LOW_ACCURACY_TIMEOUT,
          maximumAge: 60000,
        }
      );
      return;
    }

    let errorMessage = "Unable to get your location";
    
    switch (error.code) {
      case error.PERMISSION_DENIED:
        errorMessage = "Location permission denied. Please enable GPS in your browser settings.";
        break;
      case error.POSITION_UNAVAILABLE:
        errorMessage = "Location information unavailable. Please try again.";
        break;
      case error.TIMEOUT:
        errorMessage = "Location request timed out. Please check your GPS settings and try again.";
        break;
    }
    
    setState({
      latitude: null,
      longitude: null,
      error: errorMessage,
      loading: false,
    });
  }, [updatePosition]);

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
    retryCountRef.current = 0;

    // Get initial position with high accuracy first
    navigator.geolocation.getCurrentPosition(
      updatePosition,
      (err) => handleError(err, true),
      {
        enableHighAccuracy: true,
        timeout: HIGH_ACCURACY_TIMEOUT,
        maximumAge: 0,
      }
    );

    // Watch for position changes with lower accuracy for better battery/reliability
    const id = navigator.geolocation.watchPosition(
      updatePosition,
      (err) => handleError(err, false),
      {
        enableHighAccuracy: false,
        timeout: LOW_ACCURACY_TIMEOUT,
        maximumAge: DEBOUNCE_MS,
      }
    );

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
    retryCountRef.current = 0;
    
    // Try high accuracy first, fall back to low accuracy
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setState({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          error: null,
          loading: false,
        });
        lastUpdateRef.current = Date.now();
        retryCountRef.current = 0;
      },
      (err) => handleError(err, true),
      {
        enableHighAccuracy: true,
        timeout: HIGH_ACCURACY_TIMEOUT,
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
