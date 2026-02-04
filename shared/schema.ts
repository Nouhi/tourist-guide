import { z } from "zod";

// Monument/Place from Wikipedia API
export const monumentSchema = z.object({
  pageid: z.number(),
  title: z.string(),
  lat: z.number(),
  lon: z.number(),
  dist: z.number().optional(),
});

export const monumentDetailSchema = z.object({
  pageid: z.number(),
  title: z.string(),
  extract: z.string(),
  thumbnail: z.object({
    source: z.string(),
    width: z.number(),
    height: z.number(),
  }).optional(),
  coordinates: z.object({
    lat: z.number(),
    lon: z.number(),
  }).optional(),
});

export type Monument = z.infer<typeof monumentSchema>;
export type MonumentDetail = z.infer<typeof monumentDetailSchema>;

// City information
export const cityInfoSchema = z.object({
  name: z.string(),
  description: z.string(),
  thumbnail: z.object({
    source: z.string(),
    width: z.number(),
    height: z.number(),
  }).optional(),
});

export type CityInfo = z.infer<typeof cityInfoSchema>;

// Supported languages
export const supportedLanguages = [
  { code: "en", name: "English", flag: "🇬🇧" },
  { code: "fr", name: "Français", flag: "🇫🇷" },
  { code: "es", name: "Español", flag: "🇪🇸" },
] as const;

export type LanguageCode = typeof supportedLanguages[number]["code"];

// Geolocation state
export interface GeolocationState {
  latitude: number | null;
  longitude: number | null;
  error: string | null;
  loading: boolean;
}

// Audio player state
export type AudioState = "idle" | "playing" | "paused";

// Itinerary types
export interface ItineraryStop {
  monument: Monument;
  order: number;
  estimatedWalkTimeMinutes: number;
  distanceFromPrevious: number;
  reason: string;
}

export interface Itinerary {
  stops: ItineraryStop[];
  totalDistanceMeters: number;
  totalWalkTimeMinutes: number;
  theme: string;
}

// User types (for future authentication)
export interface User {
  id: string;
  username: string;
  password: string;
}

export interface InsertUser {
  username: string;
  password: string;
}

