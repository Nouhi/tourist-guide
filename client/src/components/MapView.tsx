import { useEffect, useState, useCallback, useRef } from "react";
import { GoogleMap, Marker, InfoWindow, Polyline } from "@react-google-maps/api";
import { Play, Pause, Square, Landmark, Loader2, MapPin, Navigation } from "lucide-react";
import type { Itinerary } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { fetchPlaceDetails } from "@/lib/wikipediaService";
import { useTheme } from "@/components/ThemeProvider";
import { useGoogleMaps } from "@/components/GoogleMapsProvider";
import type { Monument, MonumentDetail, LanguageCode, AudioState } from "@shared/schema";

const containerStyle = {
  width: "100%",
  height: "100%",
};

const darkMapStyles: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: "#242f3e" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
  { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#d59563" }] },
  { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#d59563" }] },
  { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#263c3f" }] },
  { featureType: "poi.park", elementType: "labels.text.fill", stylers: [{ color: "#6b9a76" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#38414e" }] },
  { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#212a37" }] },
  { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#9ca5b3" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#746855" }] },
  { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#1f2835" }] },
  { featureType: "road.highway", elementType: "labels.text.fill", stylers: [{ color: "#f3d19c" }] },
  { featureType: "transit", elementType: "geometry", stylers: [{ color: "#2f3948" }] },
  { featureType: "transit.station", elementType: "labels.text.fill", stylers: [{ color: "#d59563" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#17263c" }] },
  { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#515c6d" }] },
  { featureType: "water", elementType: "labels.text.stroke", stylers: [{ color: "#17263c" }] },
];

interface MonumentInfoContentProps {
  monument: Monument;
  language: LanguageCode;
  audioState: AudioState;
  isAudioSupported: boolean;
  onTogglePlayPause: (text: string, lang: LanguageCode) => void;
  onStopAudio: () => void;
}

function MonumentInfoContent({
  monument,
  language,
  audioState,
  isAudioSupported,
  onTogglePlayPause,
  onStopAudio,
}: MonumentInfoContentProps) {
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

      {/* Get Directions Button */}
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
  const { isLoaded } = useGoogleMaps();
  const [selectedMonument, setSelectedMonument] = useState<Monument | null>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number }>({ lat: 48.8566, lng: 2.3522 });
  const hasInitialized = useRef(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { theme } = useTheme();

  const onLoad = useCallback((mapInstance: google.maps.Map) => {
    setMap(mapInstance);
  }, []);

  const onUnmount = useCallback(() => {
    setMap(null);
  }, []);

  // Only set center on initial load or when user explicitly requests recenter
  useEffect(() => {
    if (!map || !userLocation) return;

    if (!hasInitialized.current) {
      const newCenter = { lat: userLocation[0], lng: userLocation[1] };
      map.setCenter(newCenter);
      setMapCenter(newCenter);
      map.setZoom(14);
      hasInitialized.current = true;
    }
  }, [map, userLocation]);

  // Handle explicit recenter request (when user clicks location button)
  useEffect(() => {
    if (!map || !userLocation || !shouldRecenter) return;
    
    const newCenter = { lat: userLocation[0], lng: userLocation[1] };
    map.panTo(newCenter);
    setMapCenter(newCenter);
  }, [map, userLocation, shouldRecenter]);

  const onViewportChangeRef = useRef(onViewportChange);
  onViewportChangeRef.current = onViewportChange;

  useEffect(() => {
    if (!map) return;

    const handleIdle = () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = setTimeout(() => {
        const center = map.getCenter();
        if (center) {
          setMapCenter({ lat: center.lat(), lng: center.lng() });
          
          if (onViewportChangeRef.current) {
            onViewportChangeRef.current(center.lat(), center.lng());
          }
        }
      }, 800);
    };

    const listener = map.addListener("idle", handleIdle);

    return () => {
      google.maps.event.removeListener(listener);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [map]);

  useEffect(() => {
    if (map) {
      map.setOptions({
        styles: theme === "dark" ? darkMapStyles : [],
      });
    }
  }, [map, theme]);

  const handleMarkerClick = (monument: Monument) => {
    setSelectedMonument(monument);
    onMonumentClick(monument);
  };

  if (!isLoaded) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-muted">
        <div className="text-center p-6">
          <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Google Maps not available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative">
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={mapCenter}
        zoom={14}
        onLoad={onLoad}
        onUnmount={onUnmount}
        options={{
          zoomControl: true,
          streetViewControl: false,
          mapTypeControl: false,
          fullscreenControl: false,
          styles: theme === "dark" ? darkMapStyles : [],
        }}
      >
        {userLocation && (
          <Marker
            position={{ lat: userLocation[0], lng: userLocation[1] }}
            icon={{
              path: google.maps.SymbolPath.CIRCLE,
              scale: 10,
              fillColor: "#3b82f6",
              fillOpacity: 1,
              strokeColor: "#ffffff",
              strokeWeight: 3,
            }}
            title="Your location"
          />
        )}

        {(!showItinerary || !itinerary) && monuments.map((monument) => (
          <Marker
            key={monument.pageid}
            position={{ lat: monument.lat, lng: monument.lon }}
            onClick={() => handleMarkerClick(monument)}
            icon={{
              url: "data:image/svg+xml," + encodeURIComponent(`
                <svg xmlns="http://www.w3.org/2000/svg" width="40" height="48" viewBox="0 0 40 48">
                  <!-- Pin shape background -->
                  <path d="M20 0 C31 0 40 9 40 20 C40 31 28 40 20 48 C12 40 0 31 0 20 C0 9 9 0 20 0" fill="#b45309" stroke="white" stroke-width="2"/>
                  <!-- Classical column icon -->
                  <rect x="12" y="10" width="16" height="3" rx="1" fill="white"/>
                  <rect x="14" y="13" width="3" height="14" fill="white"/>
                  <rect x="18.5" y="13" width="3" height="14" fill="white"/>
                  <rect x="23" y="13" width="3" height="14" fill="white"/>
                  <rect x="12" y="27" width="16" height="3" rx="1" fill="white"/>
                </svg>
              `),
              scaledSize: new google.maps.Size(36, 44),
              anchor: new google.maps.Point(18, 44),
            }}
          />
        ))}

        {showItinerary && itinerary && (
          <>
            <Polyline
              path={itinerary.stops.map((stop) => ({
                lat: stop.monument.lat,
                lng: stop.monument.lon,
              }))}
              options={{
                strokeColor: "#2563eb",
                strokeOpacity: 0.9,
                strokeWeight: 4,
                geodesic: true,
              }}
            />
            {itinerary.stops.map((stop) => (
              <Marker
                key={`itinerary-${stop.monument.pageid}`}
                position={{ lat: stop.monument.lat, lng: stop.monument.lon }}
                onClick={() => handleMarkerClick(stop.monument)}
                icon={{
                  url: "data:image/svg+xml," + encodeURIComponent(`
                    <svg xmlns="http://www.w3.org/2000/svg" width="36" height="44" viewBox="0 0 36 44">
                      <path d="M18 0 C28 0 36 8 36 18 C36 28 25 36 18 44 C11 36 0 28 0 18 C0 8 8 0 18 0" fill="#2563eb" stroke="white" stroke-width="2"/>
                      <circle cx="18" cy="16" r="12" fill="white"/>
                      <text x="18" y="21" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#2563eb" text-anchor="middle">${stop.order}</text>
                    </svg>
                  `),
                  scaledSize: new google.maps.Size(36, 44),
                  anchor: new google.maps.Point(18, 44),
                }}
                zIndex={1000 + stop.order}
              />
            ))}
          </>
        )}

        {selectedMonument && (
          <InfoWindow
            position={{ lat: selectedMonument.lat, lng: selectedMonument.lon }}
            onCloseClick={() => setSelectedMonument(null)}
            options={{
              pixelOffset: new google.maps.Size(0, -36),
            }}
          >
            <MonumentInfoContent
              monument={selectedMonument}
              language={language}
              audioState={audioState}
              isAudioSupported={isAudioSupported}
              onTogglePlayPause={onTogglePlayPause}
              onStopAudio={onStopAudio}
            />
          </InfoWindow>
        )}
      </GoogleMap>
    </div>
  );
}
