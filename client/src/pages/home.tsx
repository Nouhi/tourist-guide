import { useState, useCallback, useMemo, useEffect } from "react";
import { Loader2, Map, Compass, Volume2, Route } from "lucide-react";
import { MapView } from "@/components/MapView";
import { MonumentList } from "@/components/MonumentList";
import { LanguageSelector } from "@/components/LanguageSelector";
import { LocationButton } from "@/components/LocationButton";
import { MonumentBottomSheet } from "@/components/MonumentBottomSheet";
import { PermissionError } from "@/components/PermissionError";
import { VoiceSelectorDialog } from "@/components/VoiceSelectorDialog";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AudioLoadingOverlay } from "@/components/AudioLoadingOverlay";
import { ApiErrorNotification } from "@/components/ApiErrorNotification";
import { useGeolocation } from "@/hooks/useGeolocation";
import { useMonuments } from "@/hooks/useMonuments";
import { useAudioControls } from "@/hooks/useAudioControls";
import { generateItinerary } from "@/lib/itineraryGenerator";
import { Button } from "@/components/ui/button";
import type { Monument, LanguageCode } from "@shared/schema";

export default function Home() {
  const [language, setLanguage] = useState<LanguageCode>("en");
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [shouldRecenter, setShouldRecenter] = useState(false);
  const [showItinerary, setShowItinerary] = useState(false);

  const { latitude, longitude, error, loading, recenter, isTracking } = useGeolocation();

  // Audio controls hook
  const audioControls = useAudioControls();

  // Monuments and city info hook
  const monumentsData = useMonuments({
    latitude,
    longitude,
    language,
    onAudioStop: audioControls.stopAudioAndReset,
  });

  // Generate itinerary from monuments
  const itinerary = useMemo(() => {
    if (monumentsData.monuments.length === 0) return null;
    const startLocation = latitude && longitude ? { lat: latitude, lon: longitude } : null;
    return generateItinerary(monumentsData.monuments, startLocation, 8);
  }, [monumentsData.monuments, latitude, longitude]);

  // Hide itinerary if no monuments
  useEffect(() => {
    if (!itinerary && showItinerary) {
      setShowItinerary(false);
    }
  }, [itinerary, showItinerary]);

  // Handle language change
  const handleLanguageChange = useCallback(
    (newLang: LanguageCode) => {
      setLanguage(newLang);
      monumentsData.handleLanguageChange(newLang);
    },
    [monumentsData]
  );

  // Handle monument selection from map
  const handleMonumentClick = useCallback(
    (monument: Monument) => {
      monumentsData.setSelectedMonument(monument);
    },
    [monumentsData]
  );

  // Handle monument selection from list
  const handleListMonumentClick = useCallback(
    (monument: Monument) => {
      monumentsData.setSelectedMonument(monument);
      setIsSheetOpen(true);
    },
    [monumentsData]
  );

  // Handle bottom sheet close
  const handleCloseSheet = useCallback(() => {
    setIsSheetOpen(false);
    audioControls.handleStopAudio();
  }, [audioControls]);

  // Handle recenter button
  const handleRecenter = useCallback(() => {
    setShouldRecenter(true);
    recenter();
    setTimeout(() => setShouldRecenter(false), 1500);
  }, [recenter]);

  // Loading state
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

  // Permission error state
  if (error && !latitude && !longitude) {
    return <PermissionError error={error} onRetry={recenter} />;
  }

  const userLocation: [number, number] | null =
    latitude && longitude ? [latitude, longitude] : null;

  return (
    <div className="flex flex-col w-full h-screen overflow-hidden bg-background">
      {/* Header */}
      <header className="flex items-center justify-between gap-2 px-4 py-3 border-b bg-background/95 backdrop-blur-sm z-10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
            <Compass className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="font-semibold text-base leading-tight" data-testid="text-app-title">
              Tourist Guide
            </h1>
            <p className="text-xs text-muted-foreground">Discover nearby monuments</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant={showItinerary ? "default" : "outline"}
            size="sm"
            className="gap-1.5"
            onClick={() => setShowItinerary(!showItinerary)}
            disabled={!itinerary || monumentsData.monuments.length === 0}
            data-testid="button-toggle-itinerary"
          >
            <Route className="w-4 h-4" />
            <span className="hidden sm:inline">{showItinerary ? "Hide" : "Route"}</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => audioControls.setShowVoiceSelector(true)}
            data-testid="button-change-voice"
          >
            <Volume2 className="w-4 h-4" />
            <span className="hidden sm:inline max-w-[60px] truncate">
              {audioControls.selectedVoice?.name || "Voice"}
            </span>
          </Button>
          <LanguageSelector
            currentLanguage={language}
            onLanguageChange={handleLanguageChange}
            compact
          />
          <ThemeToggle />
        </div>
      </header>

      <div className="relative flex-1 min-h-0">
        <MapView
          userLocation={userLocation}
          monuments={monumentsData.monuments}
          onMonumentClick={handleMonumentClick}
          shouldRecenter={shouldRecenter}
          language={language}
          audioState={audioControls.audioState}
          isAudioSupported={audioControls.isSupported}
          onTogglePlayPause={audioControls.handleMapPlayPause}
          onStopAudio={audioControls.handleStopAudio}
          onViewportChange={monumentsData.handleViewportChange}
          itinerary={itinerary}
          showItinerary={showItinerary}
        />

        <LocationButton
          onClick={handleRecenter}
          isLoading={loading}
          isTracking={isTracking}
        />

        <AudioLoadingOverlay isLoading={audioControls.isLoading} />

        {monumentsData.isLoadingPlaces && (
          <div className="absolute top-4 right-4 z-[1000] bg-background/95 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm">Finding places...</span>
          </div>
        )}

        <ApiErrorNotification
          error={monumentsData.apiError}
          isLoading={monumentsData.isLoadingPlaces}
          onRetry={monumentsData.retryFetch}
        />
      </div>

      <div className="h-[200px] flex-shrink-0 border-t shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <MonumentList
          monuments={monumentsData.monuments}
          language={language}
          audioState={audioControls.audioState}
          currentPlayingId={audioControls.currentPlayingId}
          isAudioSupported={audioControls.isSupported}
          isLoading={monumentsData.isLoadingPlaces}
          cityInfo={monumentsData.cityInfo}
          isCityLoading={monumentsData.isCityLoading}
          onTogglePlayPause={audioControls.handleListPlayPause}
          onMonumentClick={handleListMonumentClick}
        />
      </div>

      <MonumentBottomSheet
        monument={monumentsData.selectedMonument}
        language={language}
        isOpen={isSheetOpen}
        onClose={handleCloseSheet}
        audioState={audioControls.audioState}
        isAudioSupported={audioControls.isSupported}
        onTogglePlayPause={audioControls.handleMapPlayPause}
        onStopAudio={audioControls.handleStopAudio}
      />

      <VoiceSelectorDialog
        open={audioControls.showVoiceSelector}
        onClose={() => {
          audioControls.setShowVoiceSelector(false);
        }}
        onSelectVoice={audioControls.handleVoiceSelect}
        selectedVoiceId={audioControls.selectedVoice?.voice_id}
        selectedProvider={audioControls.selectedProvider}
        onSelectProvider={audioControls.setSelectedProvider}
        providers={audioControls.providers}
      />
    </div>
  );
}
