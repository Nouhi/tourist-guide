import { useState, useEffect, useCallback } from "react";
import { fetchNearbyPlaces, fetchCityInfo } from "@/lib/wikipediaService";
import { useToast } from "@/hooks/use-toast";
import type { Monument, LanguageCode, CityInfo } from "@shared/schema";

interface UseMonumentsOptions {
  latitude: number | null;
  longitude: number | null;
  language: LanguageCode;
  onAudioStop?: () => void;
}

interface UseMonumentsReturn {
  monuments: Monument[];
  cityInfo: CityInfo | null;
  isLoadingPlaces: boolean;
  isCityLoading: boolean;
  apiError: string | null;
  selectedMonument: Monument | null;
  setSelectedMonument: (monument: Monument | null) => void;
  handleLanguageChange: (newLang: LanguageCode) => void;
  handleViewportChange: (lat: number, lon: number) => void;
  retryFetch: () => void;
}

/**
 * Custom hook for managing monuments and city info fetching
 * Handles language changes, viewport changes, and error states
 */
export function useMonuments({
  latitude,
  longitude,
  language,
  onAudioStop,
}: UseMonumentsOptions): UseMonumentsReturn {
  const [monuments, setMonuments] = useState<Monument[]>([]);
  const [selectedMonument, setSelectedMonument] = useState<Monument | null>(null);
  const [cityInfo, setCityInfo] = useState<CityInfo | null>(null);
  const [isLoadingPlaces, setIsLoadingPlaces] = useState(false);
  const [isCityLoading, setIsCityLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const { toast } = useToast();

  // Fetch monuments and city info when location changes
  useEffect(() => {
    if (latitude && longitude) {
      setIsLoadingPlaces(true);
      setIsCityLoading(true);
      setApiError(null);

      // Fetch city info in parallel with monuments
      fetchCityInfo(latitude, longitude, language)
        .then((info) => setCityInfo(info))
        .catch(() => setCityInfo(null))
        .finally(() => setIsCityLoading(false));

      fetchNearbyPlaces(latitude, longitude, language)
        .then((places) => {
          setMonuments(places);
          setApiError(null);
        })
        .catch((err) => {
          setApiError(err.message);
          toast({
            title: "Connection Error",
            description: "Failed to load nearby places. Please check your internet connection.",
            variant: "destructive",
          });
        })
        .finally(() => {
          setIsLoadingPlaces(false);
        });
    }
  }, [latitude, longitude, language, toast]);

  // Handle language change
  const handleLanguageChange = useCallback(
    (newLang: LanguageCode) => {
      onAudioStop?.();

      if (latitude && longitude) {
        setIsLoadingPlaces(true);
        setIsCityLoading(true);
        setApiError(null);

        // Fetch city info in new language
        fetchCityInfo(latitude, longitude, newLang)
          .then((info) => setCityInfo(info))
          .catch(() => setCityInfo(null))
          .finally(() => setIsCityLoading(false));

        fetchNearbyPlaces(latitude, longitude, newLang)
          .then((places) => {
            setMonuments(places);
            setApiError(null);
            // Update selected monument if it still exists in new results
            if (selectedMonument) {
              const updatedMonument = places.find(
                (p) => p.pageid === selectedMonument.pageid
              );
              if (updatedMonument) {
                setSelectedMonument(updatedMonument);
              }
            }
          })
          .catch((err) => {
            setApiError(err.message);
            toast({
              title: "Connection Error",
              description: "Failed to load places in new language.",
              variant: "destructive",
            });
          })
          .finally(() => {
            setIsLoadingPlaces(false);
          });
      }
    },
    [latitude, longitude, selectedMonument, onAudioStop, toast]
  );

  // Handle viewport change (map drag/zoom)
  const handleViewportChange = useCallback(
    (lat: number, lon: number) => {
      setIsLoadingPlaces(true);
      setIsCityLoading(true);
      setApiError(null);

      // Fetch city info for new viewport
      fetchCityInfo(lat, lon, language)
        .then((info) => setCityInfo(info))
        .catch(() => setCityInfo(null))
        .finally(() => setIsCityLoading(false));

      fetchNearbyPlaces(lat, lon, language)
        .then((places) => {
          setMonuments(places);
          setApiError(null);
        })
        .catch((err) => {
          setApiError(err.message);
        })
        .finally(() => {
          setIsLoadingPlaces(false);
        });
    },
    [language]
  );

  // Retry fetching places after an error
  const retryFetch = useCallback(() => {
    if (latitude && longitude) {
      setIsLoadingPlaces(true);
      setApiError(null);
      setMonuments([]);
      setSelectedMonument(null);

      fetchNearbyPlaces(latitude, longitude, language)
        .then((places) => {
          setMonuments(places);
          setApiError(null);
        })
        .catch((err) => setApiError(err.message))
        .finally(() => setIsLoadingPlaces(false));
    }
  }, [latitude, longitude, language]);

  return {
    monuments,
    cityInfo,
    isLoadingPlaces,
    isCityLoading,
    apiError,
    selectedMonument,
    setSelectedMonument,
    handleLanguageChange,
    handleViewportChange,
    retryFetch,
  };
}
