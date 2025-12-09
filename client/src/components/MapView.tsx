import { useEffect, useMemo, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle } from "react-leaflet";
import L from "leaflet";
import type { Monument } from "@shared/schema";

// Custom marker icon for monuments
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

// User location marker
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
}

function MapController({ center, shouldRecenter }: MapControllerProps) {
  const map = useMap();
  const hasInitialized = useRef(false);

  useEffect(() => {
    if (!hasInitialized.current) {
      map.setView(center, 13); // Zoom out to show 5km radius
      hasInitialized.current = true;
    } else if (shouldRecenter) {
      map.flyTo(center, 13, { duration: 1 });
    }
  }, [map, center, shouldRecenter]);

  return null;
}

interface MapViewProps {
  userLocation: [number, number] | null;
  monuments: Monument[];
  onMonumentClick: (monument: Monument) => void;
  shouldRecenter: boolean;
}

export function MapView({
  userLocation,
  monuments,
  onMonumentClick,
  shouldRecenter,
}: MapViewProps) {
  const defaultCenter: [number, number] = userLocation || [48.8566, 2.3522]; // Default to Paris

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
        <Popup>
          <div 
            className="text-sm font-medium"
            data-testid={`text-marker-title-${monument.pageid}`}
          >
            {monument.title}
          </div>
          {monument.dist && (
            <div 
              className="text-xs text-muted-foreground"
              data-testid={`text-marker-distance-${monument.pageid}`}
            >
              {Math.round(monument.dist)}m away
            </div>
          )}
        </Popup>
      </Marker>
    ));
  }, [monuments, onMonumentClick]);

  return (
    <div className="w-full h-screen relative">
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
        
        {userLocation && (
          <>
            <MapController center={userLocation} shouldRecenter={shouldRecenter} />
            <Marker position={userLocation} icon={userIcon}>
              <Popup>Your location</Popup>
            </Marker>
            <Circle
              center={userLocation}
              radius={5000}
              pathOptions={{
                color: "hsl(221, 83%, 53%)",
                fillColor: "hsl(221, 83%, 53%)",
                fillOpacity: 0.1,
                weight: 2,
                dashArray: "5, 10",
              }}
            />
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
