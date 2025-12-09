import type { Monument, MonumentDetail, LanguageCode } from "@shared/schema";
import { monumentSchema, monumentDetailSchema } from "@shared/schema";
import { z } from "zod";

const SEARCH_RADIUS = 5000; // 5km radius for better coverage
const MAX_RESULTS = 50;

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

  return places.map((place: any) => 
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
