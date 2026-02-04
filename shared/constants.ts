/**
 * Shared constants for tourist place filtering and identification
 */

/**
 * Keywords that indicate historical/tourist interest (case insensitive)
 * Used to filter Wikipedia places for relevant monuments and landmarks
 */
export const TOURIST_KEYWORDS = [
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
] as const;

/**
 * Keywords to exclude non-tourist places
 * Filters out commercial, residential, and modern infrastructure
 */
export const EXCLUDE_KEYWORDS = [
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
] as const;

/**
 * Helper function to check if a place title indicates a tourist attraction
 */
export function isTouristPlace(title: string): boolean {
  const lowerTitle = title.toLowerCase();

  // Check if it matches any exclude keywords
  const isExcluded = EXCLUDE_KEYWORDS.some(keyword => lowerTitle.includes(keyword));
  if (isExcluded) return false;

  // Check if it matches tourist keywords
  return TOURIST_KEYWORDS.some(keyword => lowerTitle.includes(keyword));
}
