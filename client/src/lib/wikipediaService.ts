import axios from "axios";
import type { Monument, MonumentDetail, LanguageCode } from "@shared/schema";

const SEARCH_RADIUS = 500; // meters
const MAX_RESULTS = 20;

export async function fetchNearbyPlaces(
  lat: number,
  lon: number,
  lang: LanguageCode = "en"
): Promise<Monument[]> {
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

  try {
    const response = await axios.get(`${baseUrl}?${params.toString()}`);
    const places = response.data.query?.geosearch || [];
    
    return places.map((place: any) => ({
      pageid: place.pageid,
      title: place.title,
      lat: place.lat,
      lon: place.lon,
      dist: place.dist,
    }));
  } catch (error) {
    console.error("Error fetching nearby places:", error);
    throw new Error("Failed to fetch nearby places. Please check your connection and try again.");
  }
}

export async function fetchPlaceDetails(
  pageId: number,
  lang: LanguageCode = "en"
): Promise<MonumentDetail | null> {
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

  try {
    const response = await axios.get(`${baseUrl}?${params.toString()}`);
    const pages = response.data.query?.pages;
    
    if (!pages || !pages[pageId]) {
      return null;
    }

    const page = pages[pageId];
    
    return {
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
  } catch (error) {
    console.error("Error fetching place details:", error);
    throw new Error("Failed to load monument details. Please try again.");
  }
}

// Voice mapping for different languages
export function getVoiceForLanguage(lang: LanguageCode): string {
  const voiceMap: Record<LanguageCode, string> = {
    en: "en-US",
    fr: "fr-FR",
    es: "es-ES",
  };
  return voiceMap[lang];
}
