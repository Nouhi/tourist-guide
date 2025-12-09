import { useState, useEffect, useCallback } from "react";
import { Loader2, Map, AlertCircle } from "lucide-react";
import { MapView } from "@/components/MapView";
import { LanguageSelector } from "@/components/LanguageSelector";
import { LocationButton } from "@/components/LocationButton";
import { MonumentBottomSheet } from "@/components/MonumentBottomSheet";
import { PermissionError } from "@/components/PermissionError";
import { useGeolocation } from "@/hooks/useGeolocation";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";
import { fetchNearbyPlaces } from "@/lib/wikipediaService";
import { useToast } from "@/hooks/use-toast";
import type { Monument, LanguageCode } from "@shared/schema";

export default function Home() {
  const [language, setLanguage] = useState<LanguageCode>("en");
  const [monuments, setMonuments] = useState<Monument[]>([]);
  const [selectedMonument, setSelectedMonument] = useState<Monument | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isLoadingPlaces, setIsLoadingPlaces] = useState(false);
  const [shouldRecenter, setShouldRecenter] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  
  const { latitude, longitude, error, loading, recenter, isTracking } = useGeolocation();
  const { toast } = useToast();
  const {
    audioState,
    isSupported: isAudioSupported,
    togglePlayPause,
    stop: stopAudio,
  } = useSpeechSynthesis();

  // Fetch nearby places when location changes
  useEffect(() => {
    if (latitude && longitude) {
      setIsLoadingPlaces(true);
      setApiError(null);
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

  const handleLanguageChange = useCallback((newLang: LanguageCode) => {
    stopAudio();
    setLanguage(newLang);
    
    // Re-fetch places in new language if we have location
    if (latitude && longitude) {
      setIsLoadingPlaces(true);
      setApiError(null);
      fetchNearbyPlaces(latitude, longitude, newLang)
        .then((places) => {
          setMonuments(places);
          setApiError(null);
          // Re-fetch monument detail if one is selected
          if (selectedMonument) {
            const updatedMonument = places.find(p => p.pageid === selectedMonument.pageid);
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
  }, [latitude, longitude, selectedMonument, stopAudio, toast]);

  const handleMonumentClick = useCallback((monument: Monument) => {
    setSelectedMonument(monument);
    setIsSheetOpen(true);
  }, []);

  const handleCloseSheet = useCallback(() => {
    setIsSheetOpen(false);
    stopAudio();
  }, [stopAudio]);

  const handleRecenter = useCallback(() => {
    setShouldRecenter(true);
    recenter();
    setTimeout(() => setShouldRecenter(false), 1500);
  }, [recenter]);

  // Show loading state while getting initial location
  if (loading && !latitude && !longitude) {
    return (
      <div className="w-full h-screen flex flex-col items-center justify-center bg-background gap-4">
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-4">
          <Map className="w-10 h-10 text-primary" />
        </div>
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-muted-foreground text-lg font-medium">Getting your location...</p>
        <p className="text-sm text-muted-foreground text-center max-w-xs">
          Please allow location access when prompted
        </p>
      </div>
    );
  }

  // Show error state
  if (error && !latitude && !longitude) {
    return <PermissionError error={error} onRetry={recenter} />;
  }

  const userLocation: [number, number] | null = 
    latitude && longitude ? [latitude, longitude] : null;

  return (
    <div className="relative w-full h-screen overflow-hidden">
      <MapView
        userLocation={userLocation}
        monuments={monuments}
        onMonumentClick={handleMonumentClick}
        shouldRecenter={shouldRecenter}
        language={language}
        audioState={audioState}
        isAudioSupported={isAudioSupported}
        onTogglePlayPause={togglePlayPause}
        onStopAudio={stopAudio}
      />

      <LanguageSelector
        currentLanguage={language}
        onLanguageChange={handleLanguageChange}
      />

      <LocationButton
        onClick={handleRecenter}
        isLoading={loading}
        isTracking={isTracking}
      />

      {isLoadingPlaces && (
        <div className="absolute top-4 right-4 z-[1000] bg-background/95 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="text-sm">Finding places...</span>
        </div>
      )}

      {!isLoadingPlaces && monuments.length === 0 && latitude && longitude && !apiError && (
        <div className="absolute top-4 right-4 z-[1000] bg-background/95 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg">
          <span className="text-sm text-muted-foreground" data-testid="text-no-monuments">No monuments nearby</span>
        </div>
      )}

      {apiError && !isLoadingPlaces && (
        <div className="absolute top-4 right-4 z-[1000] bg-background/95 backdrop-blur-sm px-4 py-3 rounded-2xl shadow-lg flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-destructive" />
            <span className="text-sm text-destructive" data-testid="text-api-error">Connection issue</span>
          </div>
          <button
            onClick={() => {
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
            }}
            className="text-xs text-primary underline"
            data-testid="button-retry-fetch"
          >
            Tap to retry
          </button>
        </div>
      )}

      {monuments.length > 0 && !isSheetOpen && (
        <div className="absolute bottom-4 left-4 right-20 z-[1000] bg-background/95 backdrop-blur-sm px-4 py-3 rounded-2xl shadow-lg">
          <p className="text-sm font-medium">
            {monuments.length} {monuments.length === 1 ? 'place' : 'places'} found nearby
          </p>
          <p className="text-xs text-muted-foreground">
            Tap a marker to learn more
          </p>
        </div>
      )}

      <MonumentBottomSheet
        monument={selectedMonument}
        language={language}
        isOpen={isSheetOpen}
        onClose={handleCloseSheet}
        audioState={audioState}
        isAudioSupported={isAudioSupported}
        onTogglePlayPause={togglePlayPause}
        onStopAudio={stopAudio}
      />
    </div>
  );
}
