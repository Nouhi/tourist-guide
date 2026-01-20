import type { Monument, Itinerary, ItineraryStop } from "@shared/schema";

const AVERAGE_WALKING_SPEED_KMH = 4.5;

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3;
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

function calculateWalkTime(distanceMeters: number): number {
  const distanceKm = distanceMeters / 1000;
  return Math.round((distanceKm / AVERAGE_WALKING_SPEED_KMH) * 60);
}

function findNearestNeighbor(
  current: { lat: number; lon: number },
  remaining: Monument[]
): { monument: Monument; distance: number; index: number } | null {
  if (remaining.length === 0) return null;

  let minDist = Infinity;
  let nearestIdx = 0;

  for (let i = 0; i < remaining.length; i++) {
    const d = calculateDistance(current.lat, current.lon, remaining[i].lat, remaining[i].lon);
    if (d < minDist) {
      minDist = d;
      nearestIdx = i;
    }
  }

  return {
    monument: remaining[nearestIdx],
    distance: minDist,
    index: nearestIdx,
  };
}

function generateConnectionReason(
  prev: Monument | null,
  current: Monument,
  distance: number,
  order: number
): string {
  if (order === 1) {
    return "Starting point - closest monument to begin your journey";
  }
  
  const distanceText = distance < 500 
    ? "a short walk" 
    : distance < 1000 
    ? "a pleasant stroll" 
    : "a scenic walk";

  const reasons = [
    `Just ${distanceText} away, continuing your exploration`,
    `Nearby landmark to discover next`,
    `Continue your journey with ${distanceText}`,
    `Your next stop is ${distanceText} from here`,
  ];

  return reasons[order % reasons.length];
}

export function generateItinerary(
  monuments: Monument[],
  startLocation: { lat: number; lon: number } | null,
  maxStops: number = 8
): Itinerary | null {
  if (monuments.length === 0) {
    return null;
  }

  const available = [...monuments];
  const stops: ItineraryStop[] = [];
  let totalDistance = 0;
  
  let currentLocation = startLocation || { lat: monuments[0].lat, lon: monuments[0].lon };
  
  let firstMonument: Monument;
  if (startLocation) {
    const nearest = findNearestNeighbor(currentLocation, available);
    if (!nearest) return null;
    firstMonument = nearest.monument;
    available.splice(nearest.index, 1);
    totalDistance += nearest.distance;
    
    stops.push({
      monument: firstMonument,
      order: 1,
      estimatedWalkTimeMinutes: calculateWalkTime(nearest.distance),
      distanceFromPrevious: Math.round(nearest.distance),
      reason: generateConnectionReason(null, firstMonument, nearest.distance, 1),
    });
  } else {
    firstMonument = available.shift()!;
    stops.push({
      monument: firstMonument,
      order: 1,
      estimatedWalkTimeMinutes: 0,
      distanceFromPrevious: 0,
      reason: generateConnectionReason(null, firstMonument, 0, 1),
    });
  }

  currentLocation = { lat: firstMonument.lat, lon: firstMonument.lon };
  let prevMonument: Monument = firstMonument;
  
  while (stops.length < maxStops && available.length > 0) {
    const nearest = findNearestNeighbor(currentLocation, available);
    if (!nearest) break;

    available.splice(nearest.index, 1);
    totalDistance += nearest.distance;

    const stopNumber = stops.length + 1;
    stops.push({
      monument: nearest.monument,
      order: stopNumber,
      estimatedWalkTimeMinutes: calculateWalkTime(nearest.distance),
      distanceFromPrevious: Math.round(nearest.distance),
      reason: generateConnectionReason(prevMonument, nearest.monument, nearest.distance, stopNumber),
    });

    currentLocation = { lat: nearest.monument.lat, lon: nearest.monument.lon };
    prevMonument = nearest.monument;
  }

  const totalWalkTime = stops.reduce((sum, stop) => sum + stop.estimatedWalkTimeMinutes, 0);
  
  const themes = [
    "Historic Walking Tour",
    "Cultural Discovery Route",
    "Heritage Trail",
    "Landmark Explorer",
  ];
  const theme = themes[Math.floor(Math.random() * themes.length)];

  return {
    stops,
    totalDistanceMeters: Math.round(totalDistance),
    totalWalkTimeMinutes: totalWalkTime,
    theme,
  };
}

export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)}m`;
  }
  return `${(meters / 1000).toFixed(1)}km`;
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}min` : `${hours}h`;
}
