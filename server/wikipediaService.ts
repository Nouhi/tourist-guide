import type { Monument, MonumentDetail, LanguageCode } from "@shared/schema";
import { monumentSchema, monumentDetailSchema } from "@shared/schema";
import { z } from "zod";

const SEARCH_RADIUS = 5000;
const MAX_RESULTS = 100;

// In-memory cache with longer TTL for rate limiting protection
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minute cache

// Request queue to throttle API calls
let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 500; // Minimum 500ms between requests

async function throttledFetch(url: string): Promise<Response> {
  const now = Date.now();
  const timeSinceLastRequest = now - lastRequestTime;
  
  if (timeSinceLastRequest < MIN_REQUEST_INTERVAL) {
    const waitTime = MIN_REQUEST_INTERVAL - timeSinceLastRequest;
    await new Promise(resolve => setTimeout(resolve, waitTime));
  }
  
  lastRequestTime = Date.now();
  
  // Wikipedia API requires a proper User-Agent header
  return fetch(url, {
    headers: {
      'User-Agent': 'TouristGuidePWA/1.0 (https://replit.com; contact@example.com)',
      'Accept': 'application/json',
    }
  });
}

async function fetchWithRetry(url: string, retries = 4, delay = 2000): Promise<Response> {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await throttledFetch(url);
      if (response.ok) return response;
      if (response.status === 429) {
        console.log(`Rate limited, waiting ${delay}ms before retry ${i + 1}/${retries}`);
        await new Promise(resolve => setTimeout(resolve, delay));
        delay *= 2; // Exponential backoff
      } else {
        throw new Error(`Wikipedia API error: ${response.status}`);
      }
    } catch (error: any) {
      if (i === retries - 1) throw error;
      console.log(`Request failed, retrying in ${delay}ms: ${error.message}`);
      await new Promise(resolve => setTimeout(resolve, delay));
      delay *= 2;
    }
  }
  throw new Error("Wikipedia API rate limit exceeded after retries");
}

function getCached<T>(key: string): T | null {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data as T;
  }
  cache.delete(key);
  return null;
}

function setCache(key: string, data: any): void {
  cache.set(key, { data, timestamp: Date.now() });
}

// Keywords that indicate historical/tourist interest (case insensitive)
const TOURIST_KEYWORDS = [
  // Buildings & Architecture
  "mosque", "church", "cathedral", "chapel", "temple", "synagogue", "shrine",
  "palace", "castle", "fortress", "citadel", "tower", "gate", "wall", "rampart",
  "madrasa", "medersa", "madrassa", "zawiya", "zawiyya", "mausoleum",
  // Monuments & Sites  
  "monument", "memorial", "statue", "tomb", "cemetery", "necropolis",
  "museum", "gallery", "library", "theatre", "theater", "amphitheatre",
  // Historical Places
  "historic", "historical", "heritage", "ancient", "medieval", "roman", "byzantine",
  "archaeological", "ruins", "old town", "medina", "kasbah", "casbah", "mellah",
  // Gardens & Parks
  "garden", "park", "square", "plaza",
  // Infrastructure
  "bridge", "aqueduct", "fountain", "bath", "hammam",
  // French keywords
  "mosquée", "église", "cathédrale", "palais", "château", "forteresse",
  "musée", "jardin", "pont", "fontaine", "porte", "muraille", "tour",
  // Spanish keywords
  "mezquita", "iglesia", "catedral", "palacio", "castillo", "fortaleza",
  "museo", "jardín", "puente", "fuente", "puerta", "muralla", "torre",
  // Arabic/Moroccan transliterations
  "bab", "dar", "borj", "kasr", "jama", "ribat", "riad", "fondouk", "funduq",
  // Common name patterns
  "royal", "great", "grand", "old", "ancient",
];

// Exclude non-tourist places
const EXCLUDE_KEYWORDS = [
  "university", "school", "college", "station", "airport", "hospital",
  "company", "corporation", "bank", "hotel", "restaurant", "cafe",
  "street", "avenue", "road", "highway", "railway", "metro",
  "district", "province", "region", "prefecture", "municipality", "commune",
  "football", "soccer", "stadium", "sports", "club", "team",
  "beach", "plage", "surf", "shopping", "mall", "center", "centre",
  "residence", "apartment", "villa", "housing", "neighborhood", "quartier",
  "market", "supermarket", "store", "shop", "boutique",
  "cinema", "movie", "nightclub", "bar", "pub", "disco",
  "gym", "fitness", "pool", "swimming", "golf", "tennis",
  "parking", "garage", "port", "marina", "terminal",
  "office", "building", "tower", "business", "commercial",
  "clinic", "pharmacy", "dentist", "doctor",
  "embassy", "consulate", "police", "fire",
];

function isTouristPlace(title: string): boolean {
  const lowerTitle = title.toLowerCase();
  
  // Check if it matches any exclude keywords
  const isExcluded = EXCLUDE_KEYWORDS.some(keyword => lowerTitle.includes(keyword));
  if (isExcluded) return false;
  
  // Check if it matches tourist keywords
  return TOURIST_KEYWORDS.some(keyword => lowerTitle.includes(keyword));
}

const nearbyQueryParamsSchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lon: z.coerce.number().min(-180).max(180),
  lang: z.enum(["en", "fr", "es"]).default("en"),
});

const detailQueryParamsSchema = z.object({
  pageId: z.coerce.number().int().positive(),
  lang: z.enum(["en", "fr", "es"]).default("en"),
});

export type NearbyQueryParams = z.infer<typeof nearbyQueryParamsSchema>;
export type DetailQueryParams = z.infer<typeof detailQueryParamsSchema>;

export function validateNearbyParams(params: unknown): NearbyQueryParams {
  return nearbyQueryParamsSchema.parse(params);
}

export function validateDetailParams(params: unknown): DetailQueryParams {
  return detailQueryParamsSchema.parse(params);
}

export async function fetchNearbyPlaces(
  params: NearbyQueryParams
): Promise<Monument[]> {
  const { lat, lon, lang } = params;
  
  // Round coordinates to reduce cache misses for nearby requests
  const roundedLat = Math.round(lat * 100) / 100;
  const roundedLon = Math.round(lon * 100) / 100;
  const cacheKey = `nearby:${roundedLat}:${roundedLon}:${lang}`;
  
  const cached = getCached<Monument[]>(cacheKey);
  if (cached) {
    return cached;
  }
  
  const baseUrl = `https://${lang}.wikipedia.org/w/api.php`;
  const queryParams = new URLSearchParams({
    action: "query",
    list: "geosearch",
    gscoord: `${lat}|${lon}`,
    gsradius: SEARCH_RADIUS.toString(),
    gslimit: MAX_RESULTS.toString(),
    format: "json",
    origin: "*",
  });

  const response = await fetchWithRetry(`${baseUrl}?${queryParams.toString()}`);
  const data = await response.json();
  const places = data.query?.geosearch || [];

  // Filter for historical/tourist places only
  const filteredPlaces = places.filter((place: any) => isTouristPlace(place.title));

  const results = filteredPlaces.slice(0, 50).map((place: any) => 
    monumentSchema.parse({
      pageid: place.pageid,
      title: place.title,
      lat: place.lat,
      lon: place.lon,
      dist: place.dist,
    })
  );
  
  setCache(cacheKey, results);
  return results;
}

export async function fetchPlaceDetails(
  params: DetailQueryParams
): Promise<MonumentDetail | null> {
  const { pageId, lang } = params;
  
  const cacheKey = `detail:${pageId}:${lang}`;
  const cached = getCached<MonumentDetail>(cacheKey);
  if (cached) {
    return cached;
  }
  
  const baseUrl = `https://${lang}.wikipedia.org/w/api.php`;
  const queryParams = new URLSearchParams({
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

  const response = await fetchWithRetry(`${baseUrl}?${queryParams.toString()}`);
  const data = await response.json();
  const pages = data.query?.pages;

  if (!pages || !pages[pageId]) {
    return null;
  }

  const page = pages[pageId];

  const result = monumentDetailSchema.parse({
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
  });
  
  setCache(cacheKey, result);
  return result;
}
