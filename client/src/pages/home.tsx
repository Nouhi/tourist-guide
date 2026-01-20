import { useState, useEffect, useCallback, useMemo } from "react";
import { Loader2, Map, AlertCircle, Compass, Volume2, ChevronDown, Route } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { MapView } from "@/components/MapView";
import { MonumentList } from "@/components/MonumentList";
import { LanguageSelector } from "@/components/LanguageSelector";
import { LocationButton } from "@/components/LocationButton";
import { MonumentBottomSheet } from "@/components/MonumentBottomSheet";
import { PermissionError } from "@/components/PermissionError";
import { VoiceSelectorDialog, type Voice, type VoiceProvider } from "@/components/VoiceSelectorDialog";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ItineraryPanel } from "@/components/ItineraryPanel";
import { useGeolocation } from "@/hooks/useGeolocation";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";
import { fetchNearbyPlaces, fetchCityInfo } from "@/lib/wikipediaService";
import { generateItinerary } from "@/lib/itineraryGenerator";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import type { Monument, LanguageCode, CityInfo, Itinerary } from "@shared/schema";

export default function Home() {
  const [language, setLanguage] = useState<LanguageCode>("en");
  const [monuments, setMonuments] = useState<Monument[]>([]);
  const [selectedMonument, setSelectedMonument] = useState<Monument | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isLoadingPlaces, setIsLoadingPlaces] = useState(false);
  const [shouldRecenter, setShouldRecenter] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [currentPlayingId, setCurrentPlayingId] = useState<number | null>(null);
  const [showVoiceSelector, setShowVoiceSelector] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState<Voice | null>(null);
  const [pendingPlayText, setPendingPlayText] = useState<{ text: string; lang: LanguageCode; monumentId?: number } | null>(null);
  const [cityInfo, setCityInfo] = useState<CityInfo | null>(null);
  const [isCityLoading, setIsCityLoading] = useState(false);
  const [showItinerary, setShowItinerary] = useState(false);
  
  const { latitude, longitude, error, loading, recenter, isTracking } = useGeolocation();

  const itinerary = useMemo(() => {
    if (monuments.length === 0) return null;
    const startLocation = latitude && longitude ? { lat: latitude, lon: longitude } : null;
    return generateItinerary(monuments, startLocation, 8);
  }, [monuments, latitude, longitude]);

  useEffect(() => {
    if (!itinerary && showItinerary) {
      setShowItinerary(false);
    }
  }, [itinerary, showItinerary]);
  const { toast } = useToast();
  const {
    audioState,
    isSupported: isAudioSupported,
    isLoading: isAudioLoading,
    providers,
    selectedProvider,
    setSelectedProvider,
    togglePlayPause,
    stop: stopAudio,
  } = useSpeechSynthesis();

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

  const handleLanguageChange = useCallback((newLang: LanguageCode) => {
    stopAudio();
    setCurrentPlayingId(null);
    setLanguage(newLang);
    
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
  }, []);

  const handleListMonumentClick = useCallback((monument: Monument) => {
    setSelectedMonument(monument);
    setIsSheetOpen(true);
  }, []);

  const handleCloseSheet = useCallback(() => {
    setIsSheetOpen(false);
    stopAudio();
    setCurrentPlayingId(null);
  }, [stopAudio]);

  const handleRecenter = useCallback(() => {
    setShouldRecenter(true);
    recenter();
    setTimeout(() => setShouldRecenter(false), 1500);
  }, [recenter]);

  const handleListPlayPause = useCallback((text: string, lang: LanguageCode, monumentId: number, title?: string) => {
    if (currentPlayingId === monumentId && audioState === "playing") {
      togglePlayPause(text, lang, selectedVoice?.voice_id, title);
    } else if (currentPlayingId === monumentId && audioState === "paused") {
      togglePlayPause(text, lang, selectedVoice?.voice_id, title);
    } else {
      stopAudio();
      setCurrentPlayingId(monumentId);
      setTimeout(() => togglePlayPause(text, lang, selectedVoice?.voice_id, title), 50);
    }
  }, [currentPlayingId, audioState, togglePlayPause, stopAudio, selectedVoice]);

  const handleMapPlayPause = useCallback((text: string, lang: LanguageCode, title?: string) => {
    if (audioState === "playing" || audioState === "paused") {
      togglePlayPause(text, lang, selectedVoice?.voice_id, title);
    } else {
      setCurrentPlayingId(null);
      togglePlayPause(text, lang, selectedVoice?.voice_id, title);
    }
  }, [togglePlayPause, selectedVoice, audioState]);

  const handleVoiceSelect = useCallback((voice: Voice) => {
    setSelectedVoice(voice);
    setShowVoiceSelector(false);
    if (pendingPlayText) {
      stopAudio();
      if (pendingPlayText.monumentId !== undefined) {
        setCurrentPlayingId(pendingPlayText.monumentId);
      }
      setTimeout(() => {
        togglePlayPause(pendingPlayText.text, pendingPlayText.lang, voice.voice_id);
        setPendingPlayText(null);
      }, 50);
    }
  }, [pendingPlayText, togglePlayPause, stopAudio]);

  const handleStopAudio = useCallback(() => {
    stopAudio();
    setCurrentPlayingId(null);
  }, [stopAudio]);

  const handleViewportChange = useCallback((lat: number, lon: number) => {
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
  }, [language]);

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
            <h1 className="font-semibold text-base leading-tight" data-testid="text-app-title">Tourist Guide</h1>
            <p className="text-xs text-muted-foreground">Discover nearby monuments</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() => setShowVoiceSelector(true)}
            data-testid="button-change-voice"
          >
            <Volume2 className="w-4 h-4" />
            <span className="max-w-[80px] truncate">{selectedVoice?.name || "Voice"}</span>
            <ChevronDown className="w-3 h-3 opacity-50" />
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
          monuments={monuments}
          onMonumentClick={handleMonumentClick}
          shouldRecenter={shouldRecenter}
          language={language}
          audioState={audioState}
          isAudioSupported={isAudioSupported}
          onTogglePlayPause={handleMapPlayPause}
          onStopAudio={handleStopAudio}
          onViewportChange={handleViewportChange}
          itinerary={itinerary}
          showItinerary={showItinerary}
        />

        {showItinerary && itinerary && (
          <ItineraryPanel
            itinerary={itinerary}
            onClose={() => setShowItinerary(false)}
            onStopClick={(monument) => {
              setSelectedMonument(monument);
              setIsSheetOpen(true);
            }}
          />
        )}

        <div className="absolute bottom-4 right-4 z-[999] flex flex-col gap-2">
          <Button
            size="default"
            variant="default"
            className="gap-2 shadow-lg bg-blue-600 hover:bg-blue-700 text-white"
            onClick={() => setShowItinerary(!showItinerary)}
            disabled={!itinerary || monuments.length === 0}
            data-testid="button-toggle-itinerary"
          >
            <Route className="w-4 h-4" />
            {showItinerary ? "Hide Route" : "Plan Route"}
          </Button>
        </div>

        <LocationButton
          onClick={handleRecenter}
          isLoading={loading}
          isTracking={isTracking}
        />

        {/* Audio Loading Animation Overlay */}
        <AnimatePresence>
          {isAudioLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0 z-[500] pointer-events-none flex items-center justify-center"
            >
              {/* Dark overlay */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-background/40 backdrop-blur-sm"
              />
              
              {/* Animated circles */}
              <div className="relative">
                {/* Outer pulsing rings */}
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary/30"
                    initial={{ width: 60, height: 60, opacity: 0.8 }}
                    animate={{
                      width: [60, 120 + i * 40],
                      height: [60, 120 + i * 40],
                      opacity: [0.6, 0],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      delay: i * 0.6,
                      ease: "easeOut",
                    }}
                  />
                ))}
                
                {/* Center icon container */}
                <motion.div
                  className="relative z-10 w-20 h-20 rounded-full bg-primary/20 backdrop-blur-md flex items-center justify-center border border-primary/30 shadow-lg"
                  animate={{
                    scale: [1, 1.05, 1],
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  {/* Sound wave bars */}
                  <div className="flex items-center gap-1">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <motion.div
                        key={i}
                        className="w-1.5 bg-primary rounded-full"
                        animate={{
                          height: [8, 24, 8],
                        }}
                        transition={{
                          duration: 0.8,
                          repeat: Infinity,
                          delay: i * 0.1,
                          ease: "easeInOut",
                        }}
                      />
                    ))}
                  </div>
                </motion.div>
              </div>
              
            </motion.div>
          )}
        </AnimatePresence>

        {isLoadingPlaces && (
          <div className="absolute top-4 right-4 z-[1000] bg-background/95 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm">Finding places...</span>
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
      </div>

      <div className="h-[200px] flex-shrink-0 border-t shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <MonumentList
          monuments={monuments}
          language={language}
          audioState={audioState}
          currentPlayingId={currentPlayingId}
          isAudioSupported={isAudioSupported}
          isLoading={isLoadingPlaces}
          cityInfo={cityInfo}
          isCityLoading={isCityLoading}
          onTogglePlayPause={handleListPlayPause}
          onMonumentClick={handleListMonumentClick}
        />
      </div>

      <MonumentBottomSheet
        monument={selectedMonument}
        language={language}
        isOpen={isSheetOpen}
        onClose={handleCloseSheet}
        audioState={audioState}
        isAudioSupported={isAudioSupported}
        onTogglePlayPause={handleMapPlayPause}
        onStopAudio={handleStopAudio}
      />

      <VoiceSelectorDialog
        open={showVoiceSelector}
        onClose={() => {
          setShowVoiceSelector(false);
          setPendingPlayText(null);
        }}
        onSelectVoice={handleVoiceSelect}
        selectedVoiceId={selectedVoice?.voice_id}
        selectedProvider={selectedProvider}
        onSelectProvider={setSelectedProvider}
        providers={providers}
      />
    </div>
  );
}
