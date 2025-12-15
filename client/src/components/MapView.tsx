import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle } from "react-leaflet";
import L from "leaflet";
import { Play, Pause, Square, Landmark, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fetchPlaceDetails } from "@/lib/wikipediaService";
import type { Monument, MonumentDetail, LanguageCode, AudioState } from "@shared/schema";

const monumentIcon = L.divIcon({
  className: "custom-monument-marker",
  html: `
    <div style="
      width: 40px;
      height: 40px;
      background: hsl(221, 83%, 53%);
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
      border: 3px solid white;
    ">
      <svg style="transform: rotate(45deg); width: 20px; height: 20px; color: white;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <line x1="12" y1="2" x2="12" y2="22"/>
        <path d="M17 22v-4h-1.5a2.5 2.5 0 0 1 0-5H17V8h-1.5a2.5 2.5 0 0 1 0-5H17"/>
        <path d="M7 22v-4h1.5a2.5 2.5 0 0 0 0-5H7V8h1.5a2.5 2.5 0 0 0 0-5H7"/>
      </svg>
    </div>
  `,
  iconSize: [40, 40],
  iconAnchor: [20, 40],
  popupAnchor: [0, -40],
});

const userIcon = L.divIcon({
  className: "custom-user-marker",
  html: `
    <div style="position: relative;">
      <div style="
        width: 20px;
        height: 20px;
        background: hsl(221, 83%, 53%);
        border-radius: 50%;
        border: 3px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      "></div>
      <div style="
        position: absolute;
        top: -5px;
        left: -5px;
        width: 30px;
        height: 30px;
        background: hsl(221, 83%, 53%, 0.3);
        border-radius: 50%;
        animation: pulse 2s infinite;
      "></div>
    </div>
    <style>
      @keyframes pulse {
        0% { transform: scale(1); opacity: 1; }
        100% { transform: scale(2); opacity: 0; }
      }
    </style>
  `,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

interface MapControllerProps {
  center: [number, number];
  shouldRecenter: boolean;
  onViewportChange?: (lat: number, lon: number) => void;
}

function MapController({ center, shouldRecenter, onViewportChange }: MapControllerProps) {
  const map = useMap();
  const hasInitialized = useRef(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!hasInitialized.current) {
      map.setView(center, 13);
      hasInitialized.current = true;
    } else if (shouldRecenter) {
      map.flyTo(center, 13, { duration: 1 });
    }
  }, [map, center, shouldRecenter]);

  useEffect(() => {
    if (!onViewportChange) return;

    const handleMoveEnd = () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = setTimeout(() => {
        const mapCenter = map.getCenter();
        onViewportChange(mapCenter.lat, mapCenter.lng);
      }, 2000); // 2 second debounce to reduce API calls
    };

    map.on("moveend", handleMoveEnd);
    
    return () => {
      map.off("moveend", handleMoveEnd);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [map, onViewportChange]);

  return null;
}

interface MonumentPopupContentProps {
  monument: Monument;
  language: LanguageCode;
  audioState: AudioState;
  isAudioSupported: boolean;
  onTogglePlayPause: (text: string, lang: LanguageCode) => void;
  onStopAudio: () => void;
}

function MonumentPopupContent({
  monument,
  language,
  audioState,
  isAudioSupported,
  onTogglePlayPause,
  onStopAudio,
}: MonumentPopupContentProps) {
  const [detail, setDetail] = useState<MonumentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(false);
    fetchPlaceDetails(monument.pageid, language)
      .then((data) => {
        setDetail(data);
      })
      .catch(() => {
        setError(true);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [monument.pageid, language]);

  const hasText = detail?.extract && detail.extract.trim().length > 0 && detail.extract !== "No description available.";

  return (
    <div className="w-64" data-testid={`popup-monument-${monument.pageid}`}>
      <div className="relative w-full h-32 bg-muted rounded-md overflow-hidden mb-3">
        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : detail?.thumbnail ? (
          <img
            src={detail.thumbnail.source}
            alt={monument.title}
            className="w-full h-full object-cover"
            data-testid={`img-popup-${monument.pageid}`}
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
            <Landmark className="w-10 h-10 text-primary/50" />
          </div>
        )}
      </div>

      <h3 
        className="font-semibold text-base mb-1 line-clamp-2"
        data-testid={`text-popup-title-${monument.pageid}`}
      >
        {monument.title}
      </h3>
      
      {monument.dist && (
        <p className="text-xs text-muted-foreground mb-3">
          {Math.round(monument.dist)}m away
        </p>
      )}

      {!loading && !error && (
        <p className="text-xs text-muted-foreground mb-3 line-clamp-3">
          {detail?.extract || "No description available."}
        </p>
      )}

      {isAudioSupported && hasText && !loading && !error && (
        <div className="flex items-center gap-2 pt-2 border-t">
          <Button
            size="sm"
            variant={audioState === "playing" ? "secondary" : "default"}
            onClick={() => onTogglePlayPause(detail?.extract || "", language)}
            className="flex-1 gap-2"
            data-testid={`button-popup-audio-${monument.pageid}`}
          >
            {audioState === "playing" ? (
              <>
                <Pause className="w-4 h-4" />
                Pause
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                Listen
              </>
            )}
          </Button>
          {audioState !== "idle" && (
            <Button
              size="icon"
              variant="outline"
              onClick={onStopAudio}
              data-testid={`button-popup-stop-${monument.pageid}`}
            >
              <Square className="w-4 h-4" />
            </Button>
          )}
        </div>
      )}

      {!isAudioSupported && !loading && (
        <p className="text-xs text-muted-foreground text-center py-2">
          Audio not supported
        </p>
      )}
    </div>
  );
}

interface MapViewProps {
  userLocation: [number, number] | null;
  monuments: Monument[];
  onMonumentClick: (monument: Monument) => void;
  shouldRecenter: boolean;
  language: LanguageCode;
  audioState: AudioState;
  isAudioSupported: boolean;
  onTogglePlayPause: (text: string, lang: LanguageCode) => void;
  onStopAudio: () => void;
  onViewportChange?: (lat: number, lon: number) => void;
}

export function MapView({
  userLocation,
  monuments,
  onMonumentClick,
  shouldRecenter,
  language,
  audioState,
  isAudioSupported,
  onTogglePlayPause,
  onStopAudio,
  onViewportChange,
}: MapViewProps) {
  const defaultCenter: [number, number] = userLocation || [48.8566, 2.3522];

  const monumentMarkers = useMemo(() => {
    return monuments.map((monument) => (
      <Marker
        key={monument.pageid}
        position={[monument.lat, monument.lon]}
        icon={monumentIcon}
        eventHandlers={{
          click: () => onMonumentClick(monument),
        }}
      >
        <Popup maxWidth={280} minWidth={260}>
          <MonumentPopupContent
            monument={monument}
            language={language}
            audioState={audioState}
            isAudioSupported={isAudioSupported}
            onTogglePlayPause={onTogglePlayPause}
            onStopAudio={onStopAudio}
          />
        </Popup>
      </Marker>
    ));
  }, [monuments, onMonumentClick, language, audioState, isAudioSupported, onTogglePlayPause, onStopAudio]);

  return (
    <div className="w-full h-full relative">
      <MapContainer
        center={defaultCenter}
        zoom={13}
        scrollWheelZoom={true}
        className="w-full h-full z-0"
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapController 
          center={userLocation || defaultCenter} 
          shouldRecenter={shouldRecenter}
          onViewportChange={onViewportChange}
        />
        
        {userLocation && (
          <>
            <Marker position={userLocation} icon={userIcon}>
              <Popup>Your location</Popup>
            </Marker>
          </>
        )}
        
        {monumentMarkers}
      </MapContainer>

      <div className="absolute bottom-2 right-2 z-[400] bg-background/80 backdrop-blur-sm px-2 py-1 rounded text-xs text-muted-foreground">
        &copy; OpenStreetMap contributors
      </div>
    </div>
  );
}
