import type { Monument, MonumentDetail, LanguageCode } from "@shared/schema";

export async function fetchNearbyPlaces(
  lat: number,
  lon: number,
  lang: LanguageCode = "en"
): Promise<Monument[]> {
  const params = new URLSearchParams({
    lat: lat.toString(),
    lon: lon.toString(),
    lang,
  });

  try {
    const response = await fetch(`/api/places/nearby?${params.toString()}`);
    
    if (!response.ok) {
      throw new Error("Failed to fetch nearby places");
    }
    
    return await response.json();
  } catch (error) {
    console.error("Error fetching nearby places:", error);
    throw new Error("Failed to fetch nearby places. Please check your connection and try again.");
  }
}

export async function fetchPlaceDetails(
  pageId: number,
  lang: LanguageCode = "en"
): Promise<MonumentDetail | null> {
  try {
    const response = await fetch(`/api/places/${pageId}?lang=${lang}`);
    
    if (!response.ok) {
      if (response.status === 404) {
        return null;
      }
      throw new Error("Failed to fetch place details");
    }
    
    return await response.json();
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
