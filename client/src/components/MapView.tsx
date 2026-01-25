import { useEffect, useState, useCallback, useRef } from "react";
import { GoogleMap, useJsApiLoader, Marker, InfoWindow, Polyline, DirectionsRenderer } from "@react-google-maps/api";
import { Play, Pause, Square, Landmark, Loader2, Navigation } from "lucide-react";
import type { Itinerary } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { fetchPlaceDetails } from "@/lib/wikipediaService";
import { useTheme } from "@/components/ThemeProvider";
import type { Monument, MonumentDetail, LanguageCode, AudioState } from "@shared/schema";

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";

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

const itineraryLightStyles: google.maps.MapTypeStyle[] = [
  { featureType: "road", elementType: "labels", stylers: [{ visibility: "off" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#e0e0e0" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  { featureType: "administrative", elementType: "labels", stylers: [{ visibility: "simplified" }] },
];

const itineraryDarkStyles: google.maps.MapTypeStyle[] = [
  ...darkMapStyles,
  { featureType: "road", elementType: "labels", stylers: [{ visibility: "off" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#2a3441" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  { featureType: "administrative", elementType: "labels", stylers: [{ visibility: "simplified" }] },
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
    <div className="w-64 p-2 bg-background text-foreground rounded-lg" data-testid={`popup-monument-${monument.pageid}`}>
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
        <div className="flex items-center gap-2 pt-2 border-t border-border">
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
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
  });

  const mapRef = useRef<google.maps.Map | null>(null);
  const hasInitialized = useRef(false);
  const moveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [selectedMonument, setSelectedMonument] = useState<Monument | null>(null);
  const [directionsResult, setDirectionsResult] = useState<google.maps.DirectionsResult | null>(null);
  const [directionsError, setDirectionsError] = useState<string | null>(null);
  const { theme } = useTheme();
  
  const defaultCenter = userLocation 
    ? { lat: userLocation[0], lng: userLocation[1] } 
    : { lat: 48.8566, lng: 2.3522 };

  const onLoad = useCallback((map: google.maps.Map) => {
    mapRef.current = map;
  }, []);

  const onUnmount = useCallback(() => {
    mapRef.current = null;
  }, []);

  useEffect(() => {
    if (!mapRef.current || !userLocation) return;

    if (!hasInitialized.current) {
      mapRef.current.setCenter({ lat: userLocation[0], lng: userLocation[1] });
      mapRef.current.setZoom(14);
      hasInitialized.current = true;
    }
  }, [userLocation]);

  useEffect(() => {
    if (!mapRef.current || !userLocation || !shouldRecenter) return;
    mapRef.current.panTo({ lat: userLocation[0], lng: userLocation[1] });
  }, [userLocation, shouldRecenter]);

  const handleDragEnd = useCallback(() => {
    if (!mapRef.current || !onViewportChange) return;
    
    if (moveTimeoutRef.current) {
      clearTimeout(moveTimeoutRef.current);
    }
    
    moveTimeoutRef.current = setTimeout(() => {
      const center = mapRef.current?.getCenter();
      if (center) {
        onViewportChange(center.lat(), center.lng());
      }
    }, 800);
  }, [onViewportChange]);

  useEffect(() => {
    return () => {
      if (moveTimeoutRef.current) {
        clearTimeout(moveTimeoutRef.current);
      }
    };
  }, []);

  // Calculate walking directions when itinerary changes
  useEffect(() => {
    if (!isLoaded || !showItinerary || !itinerary || itinerary.stops.length < 2) {
      setDirectionsResult(null);
      setDirectionsError(null);
      return;
    }

    const directionsService = new google.maps.DirectionsService();
    const stops = itinerary.stops;
    
    const origin = { lat: stops[0].monument.lat, lng: stops[0].monument.lon };
    const destination = { lat: stops[stops.length - 1].monument.lat, lng: stops[stops.length - 1].monument.lon };
    
    const waypoints = stops.slice(1, -1).map((stop) => ({
      location: { lat: stop.monument.lat, lng: stop.monument.lon },
      stopover: true,
    }));

    directionsService.route(
      {
        origin,
        destination,
        waypoints,
        travelMode: google.maps.TravelMode.WALKING,
        optimizeWaypoints: false,
      },
      (result, status) => {
        if (status === google.maps.DirectionsStatus.OK && result) {
          setDirectionsResult(result);
          setDirectionsError(null);
        } else {
          setDirectionsResult(null);
          setDirectionsError(`Could not calculate route: ${status}`);
        }
      }
    );
  }, [isLoaded, showItinerary, itinerary]);

  if (!GOOGLE_MAPS_API_KEY) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-muted">
        <div className="text-center p-4">
          <Landmark className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">Google Maps API key is required</p>
          <p className="text-xs text-muted-foreground mt-2">Add VITE_GOOGLE_MAPS_API_KEY to your environment</p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-muted">
        <div className="text-center p-4">
          <Landmark className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">Error loading Google Maps</p>
          <p className="text-xs text-muted-foreground mt-2">{loadError.message}</p>
        </div>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-muted">
        <div className="text-center p-4">
          <Loader2 className="w-12 h-12 mx-auto mb-4 text-muted-foreground animate-spin" />
          <p className="text-muted-foreground">Loading map...</p>
        </div>
      </div>
    );
  }

  const getMapStyles = () => {
    if (showItinerary && itinerary) {
      return theme === "dark" ? itineraryDarkStyles : itineraryLightStyles;
    }
    return theme === "dark" ? darkMapStyles : undefined;
  };

  const mapOptions: google.maps.MapOptions = {
    zoomControl: true,
    streetViewControl: false,
    mapTypeControl: false,
    fullscreenControl: false,
    styles: getMapStyles(),
  };

  const monumentMarkerSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="44" viewBox="0 0 40 48">
    <path d="M20 0 C31 0 40 9 40 20 C40 31 28 40 20 48 C12 40 0 31 0 20 C0 9 9 0 20 0" fill="#b45309" stroke="white" stroke-width="2"/>
    <rect x="12" y="10" width="16" height="3" rx="1" fill="white"/>
    <rect x="14" y="13" width="3" height="14" fill="white"/>
    <rect x="18.5" y="13" width="3" height="14" fill="white"/>
    <rect x="23" y="13" width="3" height="14" fill="white"/>
    <rect x="12" y="27" width="16" height="3" rx="1" fill="white"/>
  </svg>`;

  const createNumberedMarkerSvg = (order: number) => `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="44" viewBox="0 0 36 44">
    <path d="M18 0 C28 0 36 8 36 18 C36 28 25 36 18 44 C11 36 0 28 0 18 C0 8 8 0 18 0" fill="#2563eb" stroke="white" stroke-width="2"/>
    <circle cx="18" cy="16" r="12" fill="white"/>
    <text x="18" y="21" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#2563eb" text-anchor="middle">${order}</text>
  </svg>`;

  return (
    <div className="w-full h-full relative">
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={defaultCenter}
        zoom={14}
        onLoad={onLoad}
        onUnmount={onUnmount}
        onDragEnd={handleDragEnd}
        options={mapOptions}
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
            onClick={() => {
              setSelectedMonument(monument);
              onMonumentClick(monument);
            }}
            icon={{
              url: `data:image/svg+xml,${encodeURIComponent(monumentMarkerSvg)}`,
              scaledSize: new google.maps.Size(36, 44),
              anchor: new google.maps.Point(18, 44),
            }}
          />
        ))}

        {showItinerary && itinerary && (
          <>
            {directionsResult ? (
              <DirectionsRenderer
                directions={directionsResult}
                options={{
                  suppressMarkers: true,
                  polylineOptions: {
                    strokeColor: "#2563eb",
                    strokeWeight: 5,
                    strokeOpacity: 0.85,
                  },
                }}
              />
            ) : (
              <Polyline
                path={itinerary.stops.map((stop) => ({ lat: stop.monument.lat, lng: stop.monument.lon }))}
                options={{
                  strokeColor: "#2563eb",
                  strokeWeight: 4,
                  strokeOpacity: 0.9,
                  icons: [{
                    icon: { path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW, scale: 2 },
                    offset: "50%",
                  }],
                }}
              />
            )}
            {itinerary.stops.map((stop) => (
              <Marker
                key={`itinerary-${stop.monument.pageid}`}
                position={{ lat: stop.monument.lat, lng: stop.monument.lon }}
                onClick={() => {
                  setSelectedMonument(stop.monument);
                  onMonumentClick(stop.monument);
                }}
                icon={{
                  url: `data:image/svg+xml,${encodeURIComponent(createNumberedMarkerSvg(stop.order))}`,
                  scaledSize: new google.maps.Size(36, 44),
                  anchor: new google.maps.Point(18, 44),
                }}
              />
            ))}
          </>
        )}

        {selectedMonument && (
          <InfoWindow
            position={{ lat: selectedMonument.lat, lng: selectedMonument.lon }}
            onCloseClick={() => setSelectedMonument(null)}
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
