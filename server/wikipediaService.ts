import type { Monument, MonumentDetail, LanguageCode } from "@shared/schema";
import { monumentSchema, monumentDetailSchema } from "@shared/schema";
import { z } from "zod";

const SEARCH_RADIUS = 5000;
const MAX_RESULTS = 100;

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
  "street", "avenue", "road", "highway", "railway",
  "district", "province", "region", "prefecture", "municipality",
  "football", "soccer", "stadium", "sports",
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

  const response = await fetch(`${baseUrl}?${queryParams.toString()}`);
  
  if (!response.ok) {
    throw new Error(`Wikipedia API error: ${response.status}`);
  }

  const data = await response.json();
  const places = data.query?.geosearch || [];

  // Filter for tourist/historical places
  const filteredPlaces = places.filter((place: any) => isTouristPlace(place.title));
  
  // If no tourist places found, return top places anyway (sorted by distance)
  const resultsToUse = filteredPlaces.length > 0 ? filteredPlaces : places.slice(0, 20);

  console.log(`Found ${places.length} places, ${filteredPlaces.length} are tourist attractions`);

  return resultsToUse.slice(0, 50).map((place: any) => 
    monumentSchema.parse({
      pageid: place.pageid,
      title: place.title,
      lat: place.lat,
      lon: place.lon,
      dist: place.dist,
    })
  );
}

export async function fetchPlaceDetails(
  params: DetailQueryParams
): Promise<MonumentDetail | null> {
  const { pageId, lang } = params;
  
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

  const response = await fetch(`${baseUrl}?${queryParams.toString()}`);
  
  if (!response.ok) {
    throw new Error(`Wikipedia API error: ${response.status}`);
  }

  const data = await response.json();
  const pages = data.query?.pages;

  if (!pages || !pages[pageId]) {
    return null;
  }

  const page = pages[pageId];

  return monumentDetailSchema.parse({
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
}
