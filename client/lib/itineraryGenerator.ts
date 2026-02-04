import {
  Monument,
  Itinerary,
  ItineraryStop,
  MapBounds,
  CONNECTION_REASONS,
  ITINERARY_THEMES,
  AVERAGE_WALKING_SPEED_KMH,
  MonumentType,
} from "./types";

export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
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

export function calculateWalkTime(distanceMeters: number): number {
  const distanceKm = distanceMeters / 1000;
  return Math.round((distanceKm / AVERAGE_WALKING_SPEED_KMH) * 60);
}

export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  return `${(meters / 1000).toFixed(1)} km`;
}

export function formatWalkTime(minutes: number): string {
  if (minutes < 1) {
    return "< 1 min";
  }
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}min` : `${hours}h`;
}

const TYPE_PRIORITY: Record<MonumentType, number> = {
  palace: 10,
  temple: 9,
  mosque: 9,
  church: 8,
  museum: 8,
  ruins: 8,
  monument: 7,
  gallery: 7,
  tower: 6,
  historic: 6,
  viewpoint: 5,
  garden: 5,
  park: 4,
  bridge: 4,
  gate: 3,
  square: 3,
  default: 2,
};

function scoreMonument(monument: Monument, visited: Set<number>, typeCounts: Map<string, number>): number {
  if (visited.has(monument.pageid)) return -1;
  
  let score = TYPE_PRIORITY[monument.type] || 2;
  
  const typeCount = typeCounts.get(monument.type) || 0;
  if (typeCount > 0) {
    score -= typeCount * 2;
  }
  
  return Math.max(score, 1);
}

export function generateItinerary(
  monuments: Monument[],
  mapBounds: MapBounds | null,
  maxStops: number = 10,
  filterType: MonumentType | null = null
): Itinerary | null {
  if (monuments.length === 0) {
    return null;
  }

  let filteredMonuments = monuments;
  if (filterType && filterType !== "default") {
    filteredMonuments = monuments.filter((m) => m.type === filterType);
    if (filteredMonuments.length === 0) {
      return null;
    }
  }

  const startLat = mapBounds?.centerLat ?? filteredMonuments[0].lat;
  const startLon = mapBounds?.centerLon ?? filteredMonuments[0].lon;

  const sortedByInterest = [...filteredMonuments].sort((a, b) => {
    const priorityDiff = (TYPE_PRIORITY[b.type] || 2) - (TYPE_PRIORITY[a.type] || 2);
    if (priorityDiff !== 0) return priorityDiff;
    
    const distA = calculateDistance(startLat, startLon, a.lat, a.lon);
    const distB = calculateDistance(startLat, startLon, b.lat, b.lon);
    return distA - distB;
  });

  const stops: ItineraryStop[] = [];
  const visited = new Set<number>();
  const typeCounts = new Map<string, number>();
  let currentLat = startLat;
  let currentLon = startLon;
  let totalDistance = 0;

  const stopCount = filterType && filterType !== "default" 
    ? filteredMonuments.length 
    : Math.min(maxStops, filteredMonuments.length);

  const firstMonument = sortedByInterest[0];
  if (firstMonument) {
    const distToFirst = calculateDistance(currentLat, currentLon, firstMonument.lat, firstMonument.lon);
    visited.add(firstMonument.pageid);
    typeCounts.set(firstMonument.type, 1);
    totalDistance += distToFirst;

    stops.push({
      monument: firstMonument,
      order: 1,
      estimatedWalkTimeMinutes: calculateWalkTime(distToFirst),
      distanceFromPrevious: distToFirst,
      reason: CONNECTION_REASONS[0],
    });

    currentLat = firstMonument.lat;
    currentLon = firstMonument.lon;
  }

  for (let i = 1; i < stopCount; i++) {
    let bestMonument: Monument | null = null;
    let bestScore = -1;
    let bestDistance = Infinity;

    for (const monument of filteredMonuments) {
      const score = scoreMonument(monument, visited, typeCounts);
      if (score < 0) continue;

      const dist = calculateDistance(currentLat, currentLon, monument.lat, monument.lon);
      
      const combinedScore = score * 1000 - dist;
      
      if (combinedScore > bestScore || (combinedScore === bestScore && dist < bestDistance)) {
        bestScore = combinedScore;
        bestMonument = monument;
        bestDistance = dist;
      }
    }

    if (!bestMonument) break;

    visited.add(bestMonument.pageid);
    typeCounts.set(bestMonument.type, (typeCounts.get(bestMonument.type) || 0) + 1);
    totalDistance += bestDistance;

    const walkTime = calculateWalkTime(bestDistance);
    const reasonIndex = Math.min(i, CONNECTION_REASONS.length - 1);

    stops.push({
      monument: bestMonument,
      order: i + 1,
      estimatedWalkTimeMinutes: walkTime,
      distanceFromPrevious: bestDistance,
      reason: CONNECTION_REASONS[reasonIndex],
    });

    currentLat = bestMonument.lat;
    currentLon = bestMonument.lon;
  }

  if (stops.length === 0) {
    return null;
  }

  const totalWalkTime = stops.reduce(
    (sum, stop) => sum + stop.estimatedWalkTimeMinutes,
    0
  );

  const themeIndex = Math.floor(Math.random() * ITINERARY_THEMES.length);

  return {
    stops,
    totalDistanceMeters: totalDistance,
    totalWalkTimeMinutes: totalWalkTime,
    theme: ITINERARY_THEMES[themeIndex],
  };
}

export function getGoogleMapsDirectionsUrl(itinerary: Itinerary): string {
  if (itinerary.stops.length === 0) return "";

  const waypoints = itinerary.stops
    .map((stop) => `${stop.monument.lat},${stop.monument.lon}`)
    .join("/");

  return `https://www.google.com/maps/dir/${waypoints}`;
}
