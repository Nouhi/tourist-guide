import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { LanguageCode, Monument, Itinerary, MapBounds, MonumentType, SUPPORTED_LANGUAGES } from "@/lib/types";
import { getLanguage, setLanguage as saveLanguage } from "@/lib/storage";
import { fetchNearbyMonumentsProgressive } from "@/lib/wikipediaService";
import { generateItinerary } from "@/lib/itineraryGenerator";

interface AppContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  monuments: Monument[];
  loadingMonuments: boolean;
  selectedMonument: Monument | null;
  setSelectedMonument: (monument: Monument | null) => void;
  itinerary: Itinerary | null;
  isItineraryMode: boolean;
  selectedRouteType: MonumentType | null;
  startItinerary: (routeType: MonumentType | null) => void;
  exitItinerary: () => void;
  refreshMonuments: (lat: number, lon: number) => Promise<void>;
  userLocation: { lat: number; lon: number } | null;
  setUserLocation: (location: { lat: number; lon: number } | null) => void;
  mapBounds: MapBounds | null;
  setMapBounds: (bounds: MapBounds | null) => void;
  getMonumentCounts: () => Record<string, number>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>("en");
  const [monuments, setMonuments] = useState<Monument[]>([]);
  const [loadingMonuments, setLoadingMonuments] = useState(false);
  const [selectedMonument, setSelectedMonument] = useState<Monument | null>(null);
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [isItineraryMode, setIsItineraryMode] = useState(false);
  const [selectedRouteType, setSelectedRouteType] = useState<MonumentType | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [mapBounds, setMapBounds] = useState<MapBounds | null>(null);

  useEffect(() => {
    getLanguage().then(setLanguageState);
  }, []);

  const setLanguage = useCallback((lang: LanguageCode) => {
    setLanguageState(lang);
    saveLanguage(lang);
    if (userLocation) {
      refreshMonuments(userLocation.lat, userLocation.lon);
    }
  }, [userLocation]);

  const refreshMonuments = useCallback(
    async (lat: number, lon: number) => {
      setLoadingMonuments(true);
      try {
        const newMonuments = await fetchNearbyMonumentsProgressive(
          lat,
          lon,
          language,
          5000,
          (progressMonuments) => {
            setMonuments(progressMonuments);
          }
        );
        
        setMonuments(newMonuments);

        if (isItineraryMode && newMonuments.length > 0) {
          const newItinerary = generateItinerary(newMonuments, mapBounds, 10, selectedRouteType);
          setItinerary(newItinerary);
        }
      } catch (error) {
        console.error("Error refreshing monuments:", error);
      } finally {
        setLoadingMonuments(false);
      }
    },
    [language, isItineraryMode, mapBounds, selectedRouteType]
  );

  const startItinerary = useCallback((routeType: MonumentType | null) => {
    setSelectedRouteType(routeType);
    setIsItineraryMode(true);
    if (monuments.length > 0) {
      const newItinerary = generateItinerary(monuments, mapBounds, 10, routeType);
      setItinerary(newItinerary);
    }
  }, [monuments, mapBounds]);

  const exitItinerary = useCallback(() => {
    setIsItineraryMode(false);
    setItinerary(null);
    setSelectedRouteType(null);
  }, []);

  const getMonumentCounts = useCallback(() => {
    const counts: Record<string, number> = {};
    for (const monument of monuments) {
      counts[monument.type] = (counts[monument.type] || 0) + 1;
    }
    return counts;
  }, [monuments]);

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        monuments,
        loadingMonuments,
        selectedMonument,
        setSelectedMonument,
        itinerary,
        isItineraryMode,
        selectedRouteType,
        startItinerary,
        exitItinerary,
        refreshMonuments,
        userLocation,
        setUserLocation,
        mapBounds,
        setMapBounds,
        getMonumentCounts,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
