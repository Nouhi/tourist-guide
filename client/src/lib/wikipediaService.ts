import type { Monument, MonumentDetail, LanguageCode, CityInfo } from "@shared/schema";

const SEARCH_RADIUS = 5000;
const MAX_RESULTS = 50;

const TOURIST_KEYWORDS = [
  "mosque", "church", "cathedral", "chapel", "temple", "synagogue", "shrine",
  "palace", "castle", "fortress", "citadel", "tower", "gate", "wall",
  "madrasa", "medersa", "mausoleum", "monument", "memorial", "statue", "tomb",
  "museum", "gallery", "library", "theatre", "theater", "amphitheatre",
  "historic", "historical", "heritage", "ancient", "medieval", "roman", "byzantine",
  "archaeological", "ruins", "old town", "medina", "kasbah", "garden", "park",
  "square", "plaza", "bridge", "aqueduct", "fountain", "bath", "hammam",
  "mosquée", "église", "cathédrale", "palais", "château", "forteresse",
  "musée", "jardin", "pont", "fontaine", "porte", "muraille", "tour",
  "mezquita", "iglesia", "catedral", "palacio", "castillo", "fortaleza",
  "museo", "jardín", "puente", "fuente", "puerta", "muralla", "torre",
  "bab", "dar", "borj", "kasr", "jama", "ribat", "riad", "fondouk",
  "royal", "great", "grand", "old", "ancient",
];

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
  const isExcluded = EXCLUDE_KEYWORDS.some(keyword => lowerTitle.includes(keyword));
  if (isExcluded) return false;
  return TOURIST_KEYWORDS.some(keyword => lowerTitle.includes(keyword));
}

const nearbyCache = new Map<string, { data: Monument[]; timestamp: number }>();
const detailCache = new Map<string, { data: MonumentDetail; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000;

function getCacheKey(lat: number, lon: number, lang: string): string {
  // Round to 3 decimal places (~100m precision) for better cache granularity
  const roundedLat = Math.round(lat * 1000) / 1000;
  const roundedLon = Math.round(lon * 1000) / 1000;
  return `${roundedLat}:${roundedLon}:${lang}`;
}

export async function fetchNearbyPlaces(
  lat: number,
  lon: number,
  lang: LanguageCode = "en"
): Promise<Monument[]> {
  const cacheKey = getCacheKey(lat, lon, lang);
  const cached = nearbyCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }

  const baseUrl = `https://${lang}.wikipedia.org/w/api.php`;
  const params = new URLSearchParams({
    action: "query",
    list: "geosearch",
    gscoord: `${lat}|${lon}`,
    gsradius: SEARCH_RADIUS.toString(),
    gslimit: MAX_RESULTS.toString(),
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

  const results: Monument[] = filteredPlaces.slice(0, 30).map((place: any) => ({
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
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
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
  const voiceMap: Record<LanguageCode, string> = {
    en: "en-US",
    fr: "fr-FR",
    es: "es-ES",
  };
  return voiceMap[lang];
}

const cityCache = new Map<string, { data: CityInfo | null; timestamp: number }>();

export async function fetchCityInfo(
  lat: number,
  lon: number,
  lang: LanguageCode = "en"
): Promise<CityInfo | null> {
  const cacheKey = `city:${Math.round(lat * 10) / 10}:${Math.round(lon * 10) / 10}:${lang}`;
  const cached = cityCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }

  const baseUrl = `https://${lang}.wikipedia.org/w/api.php`;
  
  // First, find the nearest city/settlement
  const geoParams = new URLSearchParams({
    action: "query",
    list: "geosearch",
    gscoord: `${lat}|${lon}`,
    gsradius: "10000",
    gslimit: "20",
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
