import {
  Monument,
  MonumentDetail,
  LanguageCode,
  MapBounds,
  TOURIST_KEYWORDS,
  EXCLUDE_KEYWORDS,
  classifyMonumentType,
} from "./types";
import { getApiUrl } from "./query-client";

const cache = new Map<string, { data: Monument[]; timestamp: number }>();
const CACHE_TTL = 2 * 60 * 1000;

function getCacheKey(lat: number, lon: number, lang: LanguageCode): string {
  const roundedLat = lat.toFixed(2);
  const roundedLon = lon.toFixed(2);
  return `${roundedLat}:${roundedLon}:${lang}`;
}

function isTouristPlace(title: string): boolean {
  const lowerTitle = title.toLowerCase();
  const hasTouristKeyword = TOURIST_KEYWORDS.some((kw) =>
    lowerTitle.includes(kw.toLowerCase())
  );
  const hasExcludeKeyword = EXCLUDE_KEYWORDS.some((kw) =>
    lowerTitle.includes(kw.toLowerCase())
  );
  return hasTouristKeyword && !hasExcludeKeyword;
}

function generateGridPoints(
  centerLat: number,
  centerLon: number,
  radius: number
): { lat: number; lon: number }[] {
  const points: { lat: number; lon: number }[] = [];
  const latDelta = radius / 111000;
  const lonDelta = radius / (111000 * Math.cos((centerLat * Math.PI) / 180));
  
  points.push({ lat: centerLat, lon: centerLon });
  
  const offsets = [
    { latMult: 0.7, lonMult: 0 },
    { latMult: -0.7, lonMult: 0 },
    { latMult: 0, lonMult: 0.7 },
    { latMult: 0, lonMult: -0.7 },
    { latMult: 0.5, lonMult: 0.5 },
    { latMult: 0.5, lonMult: -0.5 },
    { latMult: -0.5, lonMult: 0.5 },
    { latMult: -0.5, lonMult: -0.5 },
  ];
  
  for (const offset of offsets) {
    points.push({
      lat: centerLat + latDelta * offset.latMult,
      lon: centerLon + lonDelta * offset.lonMult,
    });
  }
  
  return points;
}

async function fetchFromWikipediaGeosearch(
  lat: number,
  lon: number,
  lang: LanguageCode,
  radius: number
): Promise<Monument[]> {
  const params = new URLSearchParams({
    action: "query",
    list: "geosearch",
    gscoord: `${lat}|${lon}`,
    gsradius: Math.min(radius, 10000).toString(),
    gslimit: "50",
    format: "json",
    origin: "*",
  });

  const url = `https://${lang}.wikipedia.org/w/api.php?${params}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (!data.query || !data.query.geosearch) {
      return [];
    }

    return data.query.geosearch.map((place: any) => ({
      pageid: place.pageid,
      title: place.title,
      lat: place.lat,
      lon: place.lon,
      dist: place.dist,
      type: classifyMonumentType(place.title),
    }));
  } catch (error) {
    console.error("Wikipedia geosearch error:", error);
    return [];
  }
}

async function fetchFromWikidata(
  centerLat: number,
  centerLon: number,
  radiusKm: number
): Promise<Monument[]> {
  try {
    // Use backend proxy to avoid Android network issues
    const apiUrl = getApiUrl();
    const url = new URL("/api/wikidata/nearby", apiUrl);
    url.searchParams.set("lat", centerLat.toString());
    url.searchParams.set("lon", centerLon.toString());
    url.searchParams.set("radius", radiusKm.toString());

    const response = await fetch(url.toString());
    
    if (!response.ok) {
      return [];
    }
    
    const data = await response.json();

    if (!data.bindings) {
      return [];
    }

    return data.bindings
      .filter((item: any) => item.placeLabel && item.lat && item.lon)
      .map((item: any, index: number) => ({
        pageid: parseInt(item.place.value.split("/").pop().replace("Q", "")) || 100000 + index,
        title: item.placeLabel.value,
        lat: parseFloat(item.lat.value),
        lon: parseFloat(item.lon.value),
        dist: 0,
        type: classifyMonumentType(item.placeLabel.value),
      }));
  } catch (error) {
    console.error("Wikidata query error:", error);
    return [];
  }
}

async function fetchFromGooglePlaces(
  lat: number,
  lon: number,
  radius: number
): Promise<Monument[]> {
  try {
    const apiUrl = getApiUrl();
    const url = new URL("/api/places/nearby", apiUrl);
    url.searchParams.set("lat", lat.toString());
    url.searchParams.set("lng", lon.toString());
    url.searchParams.set("radius", Math.min(radius, 50000).toString());

    const response = await fetch(url.toString());
    
    if (!response.ok) {
      return [];
    }
    
    const data = await response.json();
    
    if (!data.monuments) {
      return [];
    }
    
    return data.monuments.map((place: any) => ({
      pageid: place.pageid || Math.random() * 1000000,
      title: place.title,
      lat: place.lat,
      lon: place.lon,
      dist: place.dist || 0,
      type: place.type || "default",
    }));
  } catch (error) {
    console.error("Google Places API error:", error);
    return [];
  }
}

function deduplicateMonuments(monuments: Monument[]): Monument[] {
  const seen = new Map<string, Monument>();
  
  for (const monument of monuments) {
    const titleKey = monument.title.toLowerCase().trim();
    const coordKey = `${monument.lat.toFixed(4)}:${monument.lon.toFixed(4)}`;
    
    const existingByTitle = seen.get(titleKey);
    const existingByCoord = seen.get(coordKey);
    
    if (!existingByTitle && !existingByCoord) {
      seen.set(titleKey, monument);
      seen.set(coordKey, monument);
    }
  }
  
  const uniqueMonuments: Monument[] = [];
  const addedIds = new Set<number>();
  
  for (const monument of seen.values()) {
    if (!addedIds.has(monument.pageid)) {
      addedIds.add(monument.pageid);
      uniqueMonuments.push(monument);
    }
  }
  
  return uniqueMonuments;
}

function filterAndSort(monuments: Monument[]): Monument[] {
  const filtered = monuments.filter((place) => {
    const lowerTitle = place.title.toLowerCase();
    const hasExcludeKeyword = EXCLUDE_KEYWORDS.some((kw) =>
      lowerTitle.includes(kw.toLowerCase())
    );
    return !hasExcludeKeyword;
  });
  
  filtered.sort((a, b) => {
    const priorityTypes = ["palace", "temple", "museum", "cathedral", "castle"];
    const aIsPriority = priorityTypes.includes(a.type);
    const bIsPriority = priorityTypes.includes(b.type);
    if (aIsPriority && !bIsPriority) return -1;
    if (!aIsPriority && bIsPriority) return 1;
    
    const aIsTourist = isTouristPlace(a.title);
    const bIsTourist = isTouristPlace(b.title);
    if (aIsTourist && !bIsTourist) return -1;
    if (!aIsTourist && bIsTourist) return 1;
    
    return (a.dist || 0) - (b.dist || 0);
  });
  
  return filtered;
}

export type OnProgressCallback = (monuments: Monument[]) => void;

export async function fetchNearbyMonumentsProgressive(
  lat: number,
  lon: number,
  lang: LanguageCode = "en",
  radius: number = 5000,
  onProgress?: OnProgressCallback
): Promise<Monument[]> {
  const cacheKey = getCacheKey(lat, lon, lang);
  const cached = cache.get(cacheKey);

  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    if (onProgress) {
      onProgress(cached.data);
    }
    return cached.data;
  }

  const allMonuments: Monument[] = [];
  const seenIds = new Set<number>();
  
  const addNewMonuments = (newMonuments: Monument[]) => {
    const unique: Monument[] = [];
    for (const m of newMonuments) {
      if (!seenIds.has(m.pageid)) {
        seenIds.add(m.pageid);
        unique.push(m);
      }
    }
    if (unique.length > 0) {
      allMonuments.push(...unique);
      const deduplicated = deduplicateMonuments(allMonuments);
      const filtered = filterAndSort(deduplicated);
      if (onProgress) {
        onProgress(filtered);
      }
    }
  };

  const gridPoints = generateGridPoints(lat, lon, radius);
  
  const centerResult = await fetchFromWikipediaGeosearch(lat, lon, lang, radius / 2);
  addNewMonuments(centerResult);
  
  const remainingPoints = gridPoints.slice(1);
  const batchSize = 3;
  
  for (let i = 0; i < remainingPoints.length; i += batchSize) {
    const batch = remainingPoints.slice(i, i + batchSize);
    const batchPromises = batch.map((point) =>
      fetchFromWikipediaGeosearch(point.lat, point.lon, lang, radius / 2)
    );
    
    const results = await Promise.all(batchPromises);
    for (const result of results) {
      addNewMonuments(result);
    }
  }
  
  try {
    const wikidataResults = await fetchFromWikidata(lat, lon, radius / 1000);
    addNewMonuments(wikidataResults);
  } catch (error) {
    console.error("Wikidata fetch failed:", error);
  }
  
  try {
    const googleResults = await fetchFromGooglePlaces(lat, lon, radius);
    addNewMonuments(googleResults);
  } catch (error) {
    console.error("Google Places fetch failed:", error);
  }
  
  const finalResults = filterAndSort(deduplicateMonuments(allMonuments));
  cache.set(cacheKey, { data: finalResults, timestamp: Date.now() });
  
  return finalResults;
}

export async function fetchNearbyMonuments(
  lat: number,
  lon: number,
  lang: LanguageCode = "en",
  radius: number = 5000
): Promise<Monument[]> {
  return fetchNearbyMonumentsProgressive(lat, lon, lang, radius);
}

export async function fetchNearbyMonumentsForBounds(
  bounds: MapBounds,
  lang: LanguageCode = "en"
): Promise<Monument[]> {
  const { centerLat, centerLon, northLat, southLat, eastLon, westLon } = bounds;
  
  const latRange = Math.abs(northLat - southLat);
  const lonRange = Math.abs(eastLon - westLon);
  const avgLatRange = (latRange + lonRange) / 2;
  const radiusKm = avgLatRange * 111;
  
  return fetchNearbyMonuments(centerLat, centerLon, lang, radiusKm * 1000);
}

export async function fetchMonumentDetails(
  pageid: number,
  lang: LanguageCode = "en"
): Promise<MonumentDetail | null> {
  const params = new URLSearchParams({
    action: "query",
    pageids: pageid.toString(),
    prop: "extracts|pageimages|coordinates",
    exintro: "true",
    explaintext: "true",
    exsectionformat: "plain",
    piprop: "thumbnail",
    pithumbsize: "800",
    format: "json",
    origin: "*",
  });

  const url = `https://${lang}.wikipedia.org/w/api.php?${params}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (!data.query || !data.query.pages) {
      return null;
    }

    const page = data.query.pages[pageid];
    if (!page || page.missing) {
      return null;
    }

    return {
      pageid: page.pageid,
      title: page.title,
      extract: page.extract || "No description available.",
      thumbnail: page.thumbnail
        ? {
            source: page.thumbnail.source,
            width: page.thumbnail.width,
            height: page.thumbnail.height,
          }
        : undefined,
      coordinates: page.coordinates?.[0]
        ? {
            lat: page.coordinates[0].lat,
            lon: page.coordinates[0].lon,
          }
        : undefined,
    };
  } catch (error) {
    console.error("Error fetching monument details:", error);
    return null;
  }
}

export function clearCache(): void {
  cache.clear();
}
