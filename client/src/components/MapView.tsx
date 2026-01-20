import { useEffect, useState, useCallback, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import { Play, Pause, Square, Landmark, Loader2, Navigation } from "lucide-react";
import type { Itinerary } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { fetchPlaceDetails } from "@/lib/wikipediaService";
import { useTheme } from "@/components/ThemeProvider";
import type { Monument, MonumentDetail, LanguageCode, AudioState } from "@shared/schema";
import "leaflet/dist/leaflet.css";

const userLocationIcon = L.divIcon({
  html: `<div style="width: 20px; height: 20px; background: #3b82f6; border: 3px solid white; border-radius: 50%; box-shadow: 0 2px 6px rgba(0,0,0,0.3);"></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
  className: "user-location-marker",
});

const monumentIcon = L.divIcon({
  html: `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="44" viewBox="0 0 40 48">
    <path d="M20 0 C31 0 40 9 40 20 C40 31 28 40 20 48 C12 40 0 31 0 20 C0 9 9 0 20 0" fill="#b45309" stroke="white" stroke-width="2"/>
    <rect x="12" y="10" width="16" height="3" rx="1" fill="white"/>
    <rect x="14" y="13" width="3" height="14" fill="white"/>
    <rect x="18.5" y="13" width="3" height="14" fill="white"/>
    <rect x="23" y="13" width="3" height="14" fill="white"/>
    <rect x="12" y="27" width="16" height="3" rx="1" fill="white"/>
  </svg>`,
  iconSize: [36, 44],
  iconAnchor: [18, 44],
  popupAnchor: [0, -44],
  className: "monument-marker",
});

function createNumberedIcon(order: number) {
  return L.divIcon({
    html: `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="44" viewBox="0 0 36 44">
      <path d="M18 0 C28 0 36 8 36 18 C36 28 25 36 18 44 C11 36 0 28 0 18 C0 8 8 0 18 0" fill="#2563eb" stroke="white" stroke-width="2"/>
      <circle cx="18" cy="16" r="12" fill="white"/>
      <text x="18" y="21" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#2563eb" text-anchor="middle">${order}</text>
    </svg>`,
    iconSize: [36, 44],
    iconAnchor: [18, 44],
    popupAnchor: [0, -44],
    className: "itinerary-marker",
  });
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
    <div className="w-64 p-1" data-testid={`popup-monument-${monument.pageid}`}>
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
        className="font-semibold text-base mb-1 line-clamp-2 text-foreground"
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

      <Button
        size="sm"
        variant="outline"
        className="w-full gap-2 mb-2"
        onClick={() => {
          const url = `https://www.google.com/maps/dir/?api=1&destination=${monument.lat},${monument.lon}`;
          window.open(url, '_blank');
        }}
        data-testid={`button-directions-${monument.pageid}`}
      >
        <Navigation className="w-4 h-4" />
        Get Directions
      </Button>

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

interface MapEventsHandlerProps {
  onViewportChange?: (lat: number, lon: number) => void;
}

function MapEventsHandler({ onViewportChange }: MapEventsHandlerProps) {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useMapEvents({
    moveend: (e) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = setTimeout(() => {
        const center = e.target.getCenter();
        if (onViewportChange) {
          onViewportChange(center.lat, center.lng);
        }
      }, 800);
    },
  });

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return null;
}

interface RecenterControlProps {
  userLocation: [number, number] | null;
  shouldRecenter: boolean;
  hasInitialized: React.MutableRefObject<boolean>;
}

function RecenterControl({ userLocation, shouldRecenter, hasInitialized }: RecenterControlProps) {
  const map = useMap();

  useEffect(() => {
    if (!userLocation) return;

    if (!hasInitialized.current) {
      map.setView([userLocation[0], userLocation[1]], 14);
      hasInitialized.current = true;
    }
  }, [map, userLocation, hasInitialized]);

  useEffect(() => {
    if (!userLocation || !shouldRecenter) return;
    map.panTo([userLocation[0], userLocation[1]]);
  }, [map, userLocation, shouldRecenter]);

  return null;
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
  itinerary?: Itinerary | null;
  showItinerary?: boolean;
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
  itinerary,
  showItinerary,
}: MapViewProps) {
  const hasInitialized = useRef(false);
  const { theme } = useTheme();
  
  const defaultCenter: [number, number] = userLocation || [48.8566, 2.3522];
  
  const tileUrl = theme === "dark"
    ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
    : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
  
  const attribution = theme === "dark"
    ? '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
    : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

  return (
    <div className="w-full h-full relative">
      <MapContainer
        center={defaultCenter}
        zoom={14}
        style={{ width: "100%", height: "100%" }}
        zoomControl={true}
      >
        <TileLayer url={tileUrl} attribution={attribution} />
        
        <RecenterControl
          userLocation={userLocation}
          shouldRecenter={shouldRecenter}
          hasInitialized={hasInitialized}
        />
        
        <MapEventsHandler onViewportChange={onViewportChange} />

        {userLocation && (
          <Marker position={userLocation} icon={userLocationIcon}>
            <Popup>Your location</Popup>
          </Marker>
        )}

        {(!showItinerary || !itinerary) && monuments.map((monument) => (
          <Marker
            key={monument.pageid}
            position={[monument.lat, monument.lon]}
            icon={monumentIcon}
            eventHandlers={{
              click: () => onMonumentClick(monument),
            }}
          >
            <Popup>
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
        ))}

        {showItinerary && itinerary && (
          <>
            <Polyline
              positions={itinerary.stops.map((stop) => [stop.monument.lat, stop.monument.lon] as [number, number])}
              pathOptions={{
                color: "#2563eb",
                weight: 4,
                opacity: 0.9,
              }}
            />
            {itinerary.stops.map((stop) => (
              <Marker
                key={`itinerary-${stop.monument.pageid}`}
                position={[stop.monument.lat, stop.monument.lon]}
                icon={createNumberedIcon(stop.order)}
                eventHandlers={{
                  click: () => onMonumentClick(stop.monument),
                }}
              >
                <Popup>
                  <MonumentPopupContent
                    monument={stop.monument}
                    language={language}
                    audioState={audioState}
                    isAudioSupported={isAudioSupported}
                    onTogglePlayPause={onTogglePlayPause}
                    onStopAudio={onStopAudio}
                  />
                </Popup>
              </Marker>
            ))}
          </>
        )}
      </MapContainer>
    </div>
  );
}
