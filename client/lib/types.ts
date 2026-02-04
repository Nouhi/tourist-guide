export type MonumentType = 
  | "temple"
  | "museum"
  | "park"
  | "viewpoint"
  | "palace"
  | "church"
  | "mosque"
  | "monument"
  | "historic"
  | "ruins"
  | "gallery"
  | "garden"
  | "bridge"
  | "tower"
  | "gate"
  | "square"
  | "default";

export interface Monument {
  pageid: number;
  title: string;
  lat: number;
  lon: number;
  dist?: number;
  type: MonumentType;
}

export interface MapBounds {
  northLat: number;
  southLat: number;
  eastLon: number;
  westLon: number;
  centerLat: number;
  centerLon: number;
}

export interface MonumentDetail {
  pageid: number;
  title: string;
  extract: string;
  thumbnail?: {
    source: string;
    width: number;
    height: number;
  };
  coordinates?: {
    lat: number;
    lon: number;
  };
}

export interface CityInfo {
  name: string;
  description: string;
  thumbnail?: {
    source: string;
    width: number;
    height: number;
  };
}

export interface Language {
  code: LanguageCode;
  name: string;
  flag: string;
}

export type LanguageCode = "en" | "fr" | "es" | "de" | "it" | "pt" | "zh" | "ja";

export const SUPPORTED_LANGUAGES: Language[] = [
  { code: "en", name: "English", flag: "EN" },
  { code: "fr", name: "Français", flag: "FR" },
  { code: "es", name: "Español", flag: "ES" },
  { code: "de", name: "Deutsch", flag: "DE" },
  { code: "it", name: "Italiano", flag: "IT" },
  { code: "pt", name: "Português", flag: "PT" },
  { code: "zh", name: "中文", flag: "ZH" },
  { code: "ja", name: "日本語", flag: "JA" },
];

export interface GeolocationState {
  latitude: number | null;
  longitude: number | null;
  error: string | null;
  loading: boolean;
}

export type AudioState = "idle" | "playing" | "paused";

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

export const TOURIST_KEYWORDS = [
  // Religious sites
  "mosque", "church", "cathedral", "chapel", "temple", "synagogue", "shrine",
  "pagoda", "stupa", "monastery", "abbey", "basilica", "convent", "priory",
  // Palaces & fortifications
  "palace", "castle", "fortress", "citadel", "tower", "gate", "wall", "fort",
  "manor", "mansion", "villa", "chateau", "schloss", "kremlin", "alcazar",
  // Educational & religious buildings
  "madrasa", "medersa", "mausoleum", "monument", "memorial", "statue", "tomb",
  "cenotaph", "obelisk", "column", "arch", "triumphal",
  // Cultural venues
  "museum", "gallery", "library", "theatre", "theater", "amphitheatre", "opera",
  "concert hall", "cultural center", "art center", "exhibition",
  // Historical keywords
  "historic", "historical", "heritage", "ancient", "medieval", "roman", "byzantine",
  "archaeological", "ruins", "old town", "medina", "kasbah", "unesco",
  // Nature & gardens
  "garden", "park", "botanical", "zoo", "aquarium", "arboretum", "reserve",
  "national park", "nature reserve", "sanctuary",
  // Urban landmarks
  "square", "plaza", "piazza", "platz", "place", "bridge", "aqueduct", 
  "fountain", "bath", "hammam", "bazaar", "market", "souk", "souq",
  // Viewpoints & natural features
  "viewpoint", "lookout", "observation", "belvedere", "mirador", "panorama",
  "waterfall", "falls", "cave", "grotto", "gorge", "canyon", "cliff",
  "lighthouse", "landmark", "point of interest",
  // French terms
  "mosquée", "église", "cathédrale", "palais", "château", "forteresse",
  "musée", "jardin", "pont", "fontaine", "porte", "muraille", "tour",
  "abbaye", "basilique", "belvédère", "marché",
  // Spanish terms
  "mezquita", "iglesia", "catedral", "palacio", "castillo", "fortaleza",
  "museo", "jardín", "puente", "fuente", "puerta", "muralla", "torre",
  "mercado", "mirador", "parque",
  // Arabic/Moroccan terms
  "bab", "dar", "borj", "kasr", "jama", "ribat", "riad", "fondouk",
  "souk", "mellah", "zawiya", "qubba",
  // German terms
  "kirche", "dom", "schloss", "burg", "turm", "brücke", "rathaus",
  "marktplatz", "altstadt", "garten",
  // Italian terms
  "duomo", "palazzo", "castello", "ponte", "piazza", "fontana", "giardino",
  "basilica", "campanile", "villa",
  // Japanese terms
  "jinja", "tera", "jo", "en", "mon",
  // Chinese terms
  "gong", "miao", "ta", "yuan",
  // General qualifiers
  "royal", "great", "grand", "old", "ancient", "famous", "major", "main",
  "national", "imperial", "state", "city",
];

export const EXCLUDE_KEYWORDS = [
  "university", "school", "college", "hospital", "clinic",
  "company", "corporation", "bank", "insurance",
  "street", "avenue", "road", "highway", "railway", "metro line",
  "district", "province", "region", "prefecture", "municipality", "commune",
  "football", "soccer", "stadium", "sports club", "team", "f.c.", "fc ",
  "shopping mall", "supermarket", "hypermarket",
  "residential", "apartment", "housing", "office building",
  "bus stop", "taxi", "parking",
];

export const CONNECTION_REASONS = [
  "Starting point - closest monument to begin your journey",
  "Just a short walk away, continuing your exploration",
  "Nearby landmark to discover next",
  "Continue your journey with a pleasant stroll",
  "A fascinating stop along the way",
  "Perfect next destination on your route",
  "Another historic gem awaits",
  "The path leads naturally here",
];

export const ITINERARY_THEMES = [
  "Historic Walking Tour",
  "Cultural Discovery Route",
  "Heritage Trail",
  "Landmark Explorer",
];

export const VOICE_MAP: Record<LanguageCode, string> = {
  en: "en-US",
  fr: "fr-FR",
  es: "es-ES",
  de: "de-DE",
  it: "it-IT",
  pt: "pt-PT",
  zh: "zh-CN",
  ja: "ja-JP",
};

export const AVERAGE_WALKING_SPEED_KMH = 4.5;

export function classifyMonumentType(title: string): MonumentType {
  const lowerTitle = title.toLowerCase();
  
  if (/temple|wat\s|shrine|jinja|tera|pagoda|stupa/.test(lowerTitle)) return "temple";
  if (/mosque|masjid|jami|jama/.test(lowerTitle)) return "mosque";
  if (/church|cathedral|chapel|basilica|abbey|monastery|convent/.test(lowerTitle)) return "church";
  if (/museum|musée|museo|muzeum/.test(lowerTitle)) return "museum";
  if (/gallery|galerie|galleria/.test(lowerTitle)) return "gallery";
  if (/palace|palais|palacio|schloss|château|castle|fortress|citadel|fort/.test(lowerTitle)) return "palace";
  if (/park|jardin|garden|botanical|zoo/.test(lowerTitle)) return "park";
  if (/viewpoint|observation|lookout|panorama|belvedere|mirador/.test(lowerTitle)) return "viewpoint";
  if (/tower|tour\s|torre|turm/.test(lowerTitle)) return "tower";
  if (/gate|porte|puerta|tor\s|bab\s/.test(lowerTitle)) return "gate";
  if (/bridge|pont|puente|brücke/.test(lowerTitle)) return "bridge";
  if (/square|plaza|place|piazza|platz/.test(lowerTitle)) return "square";
  if (/ruins|archaeological|ancient|roman|amphitheatre|colosseum/.test(lowerTitle)) return "ruins";
  if (/monument|memorial|statue|sculpture|obelisk/.test(lowerTitle)) return "monument";
  if (/historic|heritage|old town|medina|kasbah/.test(lowerTitle)) return "historic";
  
  return "default";
}

export const MONUMENT_TYPE_ICONS: Record<MonumentType, string> = {
  temple: "sunrise",
  mosque: "moon",
  church: "home",
  museum: "archive",
  gallery: "image",
  palace: "award",
  park: "feather",
  garden: "sun",
  viewpoint: "eye",
  tower: "navigation",
  gate: "log-in",
  bridge: "minus",
  square: "maximize",
  ruins: "layers",
  monument: "flag",
  historic: "book-open",
  default: "map-pin",
};

export const MONUMENT_TYPE_COLORS: Record<MonumentType, { primary: string; secondary: string }> = {
  temple: { primary: "#E17055", secondary: "#FAB1A0" },
  mosque: { primary: "#00B894", secondary: "#55EFC4" },
  church: { primary: "#6C5CE7", secondary: "#A29BFE" },
  museum: { primary: "#E17055", secondary: "#FDCB6E" },
  gallery: { primary: "#FD79A8", secondary: "#FDCBDC" },
  palace: { primary: "#FDCB6E", secondary: "#FFEAA7" },
  park: { primary: "#00B894", secondary: "#55EFC4" },
  garden: { primary: "#00CEC9", secondary: "#81ECEC" },
  viewpoint: { primary: "#0984E3", secondary: "#74B9FF" },
  tower: { primary: "#636E72", secondary: "#B2BEC3" },
  gate: { primary: "#E17055", secondary: "#FAB1A0" },
  bridge: { primary: "#2D3436", secondary: "#636E72" },
  square: { primary: "#006D77", secondary: "#00B894" },
  ruins: { primary: "#C69963", secondary: "#E1C699" },
  monument: { primary: "#006D77", secondary: "#00B894" },
  historic: { primary: "#A17851", secondary: "#C69963" },
  default: { primary: "#006D77", secondary: "#00B894" },
};

export const MONUMENT_TYPE_LABELS: Record<MonumentType, string> = {
  temple: "Temple",
  mosque: "Mosque",
  church: "Church",
  museum: "Museum",
  gallery: "Gallery",
  palace: "Palace",
  park: "Park",
  garden: "Garden",
  viewpoint: "Viewpoint",
  tower: "Tower",
  gate: "Gate",
  bridge: "Bridge",
  square: "Square",
  ruins: "Ruins",
  monument: "Monument",
  historic: "Historic Site",
  default: "Landmark",
};
