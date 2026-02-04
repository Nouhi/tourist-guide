import type { Monument, MonumentDetail, LanguageCode, CityInfo } from "@shared/schema";
import { isTouristPlace } from "@shared/constants";
import { WIKIPEDIA_CONFIG, LANGUAGE_CONFIG, CACHE_CONFIG } from "@shared/config";

// Tourist place filtering is now handled by shared/constants.ts

const nearbyCache = new Map<string, { data: Monument[]; timestamp: number }>();
const detailCache = new Map<string, { data: MonumentDetail; timestamp: number }>();
const cityCache = new Map<string, { data: CityInfo | null; timestamp: number }>();

function getCacheKey(lat: number, lon: number, lang: string): string {
  const precision = CACHE_CONFIG.COORDINATE_PRECISION.DETAILED;
  const factor = Math.pow(10, precision);
  const roundedLat = Math.round(lat * factor) / factor;
  const roundedLon = Math.round(lon * factor) / factor;
  return `${roundedLat}:${roundedLon}:${lang}`;
}

export async function fetchNearbyPlaces(
  lat: number,
  lon: number,
  lang: LanguageCode = "en"
): Promise<Monument[]> {
  const cacheKey = getCacheKey(lat, lon, lang);
  const cached = nearbyCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < WIKIPEDIA_CONFIG.CACHE_TTL) {
    return cached.data;
  }

  const baseUrl = `https://${lang}.wikipedia.org/w/api.php`;
  const params = new URLSearchParams({
    action: "query",
    list: "geosearch",
    gscoord: `${lat}|${lon}`,
    gsradius: WIKIPEDIA_CONFIG.SEARCH_RADIUS.toString(),
    gslimit: WIKIPEDIA_CONFIG.MAX_RESULTS.toString(),
    format: "json",
    origin: "*",
  });

  const response = await fetch(`${baseUrl}?${params.toString()}`);

  if (!response.ok) {
    throw new Error("Failed to fetch nearby places");
  }

  const data = await response.json();
  const places = data.query?.geosearch || [];

  const filteredPlaces = places.filter((place: any) => isTouristPlace(place.title));

  const results: Monument[] = filteredPlaces.slice(0, WIKIPEDIA_CONFIG.MAX_CLIENT_RESULTS).map((place: any) => ({
    pageid: place.pageid,
    title: place.title,
    lat: place.lat,
    lon: place.lon,
    dist: place.dist,
  }));

  nearbyCache.set(cacheKey, { data: results, timestamp: Date.now() });
  return results;
}

export async function fetchPlaceDetails(
  pageId: number,
  lang: LanguageCode = "en"
): Promise<MonumentDetail | null> {
  const cacheKey = `${pageId}:${lang}`;
  const cached = detailCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < WIKIPEDIA_CONFIG.CACHE_TTL) {
    return cached.data;
  }

  const baseUrl = `https://${lang}.wikipedia.org/w/api.php`;
  const params = new URLSearchParams({
    action: "query",
    pageids: pageId.toString(),
    prop: "extracts|pageimages|coordinates",
    exintro: "true",
    explaintext: "true",
    exsectionformat: "plain",
    piprop: "thumbnail",
    pithumbsize: "800",
    format: "json",
    origin: "*",
  });

  const response = await fetch(`${baseUrl}?${params.toString()}`);
  
  if (!response.ok) {
    if (response.status === 404) {
      return null;
    }
    throw new Error("Failed to fetch place details");
  }
  
  const data = await response.json();
  const pages = data.query?.pages;

  if (!pages || !pages[pageId]) {
    return null;
  }

  const page = pages[pageId];
  const result: MonumentDetail = {
    pageid: page.pageid,
    title: page.title,
    extract: page.extract || "No description available.",
    thumbnail: page.thumbnail ? {
      source: page.thumbnail.source,
      width: page.thumbnail.width,
      height: page.thumbnail.height,
    } : undefined,
    coordinates: page.coordinates?.[0] ? {
      lat: page.coordinates[0].lat,
      lon: page.coordinates[0].lon,
    } : undefined,
  };

  detailCache.set(cacheKey, { data: result, timestamp: Date.now() });
  return result;
}

export function getVoiceForLanguage(lang: LanguageCode): string {
  return LANGUAGE_CONFIG.VOICE_MAP[lang];
}

export async function fetchCityInfo(
  lat: number,
  lon: number,
  lang: LanguageCode = "en"
): Promise<CityInfo | null> {
  const precision = CACHE_CONFIG.COORDINATE_PRECISION.CITY;
  const factor = Math.pow(10, precision);
  const roundedLat = Math.round(lat * factor) / factor;
  const roundedLon = Math.round(lon * factor) / factor;
  const cacheKey = `city:${roundedLat}:${roundedLon}:${lang}`;
  const cached = cityCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < WIKIPEDIA_CONFIG.CACHE_TTL) {
    return cached.data;
  }

  const baseUrl = `https://${lang}.wikipedia.org/w/api.php`;

  // First, find the nearest city/settlement
  const geoParams = new URLSearchParams({
    action: "query",
    list: "geosearch",
    gscoord: `${lat}|${lon}`,
    gsradius: WIKIPEDIA_CONFIG.CITY_SEARCH_RADIUS.toString(),
    gslimit: WIKIPEDIA_CONFIG.CITY_SEARCH_LIMIT.toString(),
    format: "json",
    origin: "*",
  });

  try {
    const geoResponse = await fetch(`${baseUrl}?${geoParams.toString()}`);
    if (!geoResponse.ok) return null;
    
    const geoData = await geoResponse.json();
    const places = geoData.query?.geosearch || [];
    
    // Look for city/settlement articles (exclude small places, buildings)
    const cityKeywords = ["city", "town", "municipality", "commune", "district", "medina", "ville", "ciudad"];
    const excludeKeywords = ["mosque", "church", "palace", "museum", "monument", "station", "hotel", "street"];
    
    let cityArticle = places.find((p: any) => {
      const lower = p.title.toLowerCase();
      const isCity = cityKeywords.some(k => lower.includes(k)) || 
                     !excludeKeywords.some(k => lower.includes(k));
      return isCity && p.dist < 5000;
    });
    
    // If no city found, use the first result that's not a building
    if (!cityArticle) {
      cityArticle = places.find((p: any) => 
        !excludeKeywords.some(k => p.title.toLowerCase().includes(k))
      );
    }
    
    if (!cityArticle) {
      cityCache.set(cacheKey, { data: null, timestamp: Date.now() });
      return null;
    }

    // Now fetch the city details
    const detailParams = new URLSearchParams({
      action: "query",
      pageids: cityArticle.pageid.toString(),
      prop: "extracts|pageimages",
      exintro: "true",
      explaintext: "true",
      exsentences: "4",
      piprop: "thumbnail",
      pithumbsize: "400",
      format: "json",
      origin: "*",
    });

    const detailResponse = await fetch(`${baseUrl}?${detailParams.toString()}`);
    if (!detailResponse.ok) return null;
    
    const detailData = await detailResponse.json();
    const page = detailData.query?.pages?.[cityArticle.pageid];
    
    if (!page || !page.extract) {
      cityCache.set(cacheKey, { data: null, timestamp: Date.now() });
      return null;
    }

    const result: CityInfo = {
      name: page.title,
      description: page.extract,
      thumbnail: page.thumbnail ? {
        source: page.thumbnail.source,
        width: page.thumbnail.width,
        height: page.thumbnail.height,
      } : undefined,
    };

    cityCache.set(cacheKey, { data: result, timestamp: Date.now() });
    return result;
  } catch {
    return null;
  }
}
